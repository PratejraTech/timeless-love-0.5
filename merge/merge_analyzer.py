#!/usr/bin/env python3
"""
merge_analyzer.py

Intelligence-gathering script for merging a Next.js frontend and a Python backend.

- Recursively scans:
    ../frontend/*
    ../backend/*

- Extracts:
    - Backend endpoints from Python route decorators (@app.get/post/..., @router.get/post/...)
    - Frontend HTTP calls via fetch(), axios.*, and simple apiClient.* usage

- Builds an "endpoint matrix":
    - Which endpoints exist in the backend
    - Which URLs the frontend calls
    - Where they match / don't match

- Writes:
    - Detailed log file    → merge/logs/merge_scan_<timestamp>.log
    - Markdown report file → merge/reports/merge_report_<timestamp>.md

It DOES NOT modify frontend/ or backend/ in any way.
"""

import logging
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple
from urllib.parse import urlparse


# ---------- Models ----------

class FrontendCall:
    def __init__(self, file: Path, line_no: int, raw: str, method: Optional[str], url: str):
        self.file = file
        self.line_no = line_no
        self.raw = raw.strip()
        self.method = method
        self.url = url
        self.path = self._extract_path(url)

    def _extract_path(self, url: str) -> str:
        # Handle absolute URLs and relative URLs
        if url.startswith("http://") or url.startswith("https://"):
            try:
                return urlparse(url).path or "/"
            except Exception:
                return url
        return url

    def __repr__(self) -> str:
        return f"<FrontendCall {self.method or '?'} {self.url} @ {self.file}:{self.line_no}>"


class BackendEndpoint:
    def __init__(self, file: Path, line_no: int, method: str, path: str, raw: str):
        self.file = file
        self.line_no = line_no
        self.method = method.upper()
        self.path = path
        self.raw = raw.strip()

    def __repr__(self) -> str:
        return f"<BackendEndpoint {self.method} {self.path} @ {self.file}:{self.line_no}>"


# ---------- Logging Setup ----------

def setup_logging(script_dir: Path, timestamp: str) -> logging.Logger:
    logs_dir = script_dir / "logs"
    logs_dir.mkdir(parents=True, exist_ok=True)

    log_file = logs_dir / f"merge_scan_{timestamp}.log"

    logger = logging.getLogger("merge_analyzer")
    logger.setLevel(logging.DEBUG)

    # File handler
    fh = logging.FileHandler(log_file, encoding="utf-8")
    fh.setLevel(logging.DEBUG)

    # Console handler (info-level to avoid being too noisy)
    ch = logging.StreamHandler(sys.stdout)
    ch.setLevel(logging.INFO)

    formatter = logging.Formatter(
        fmt="%(asctime)s [%(levelname)s] %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    fh.setFormatter(formatter)
    ch.setFormatter(formatter)

    logger.addHandler(fh)
    logger.addHandler(ch)

    logger.info("Logging initialised")
    logger.info(f"Log file: {log_file}")

    return logger


# ---------- Scanners ----------

FRONTEND_EXTENSIONS = {".ts", ".tsx", ".js", ".jsx"}
BACKEND_EXTENSIONS = {".py"}


def scan_frontend(frontend_dir: Path, logger: logging.Logger) -> List[FrontendCall]:
    """
    Scan the frontend tree for HTTP calls.

    Heuristics:
    - fetch("<url>")
    - axios.<method>("<url>")
    - apiClient.<method>("<endpoint>")
    """
    calls: List[FrontendCall] = []

    logger.info(f"Scanning frontend directory: {frontend_dir}")
    if not frontend_dir.exists():
        logger.warning(f"Frontend directory does not exist: {frontend_dir}")
        return calls

    # Regex patterns
    fetch_pattern = re.compile(r"""fetch\(\s*(['"])(?P<url>[^'"]+)\1""")
    axios_pattern = re.compile(
        r"""axios\.(?P<method>get|post|put|delete|patch|head)\s*\(\s*(['"])(?P<url>[^'"]+)\2"""
    )
    apiclient_pattern = re.compile(
        r"""apiClient\.(?P<method>get|post|put|delete|patch|request)\s*\(\s*(['"])(?P<url>[^'"]+)\2"""
    )

    for path in frontend_dir.rglob("*"):
        if not path.is_file() or path.suffix not in FRONTEND_EXTENSIONS:
            continue

        logger.debug(f"Scanning frontend file: {path}")
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception as e:
            logger.error(f"Failed to read {path}: {e}")
            continue

        for i, line in enumerate(text.splitlines(), start=1):
            for match in fetch_pattern.finditer(line):
                url = match.group("url")
                call = FrontendCall(path, i, line, method=None, url=url)
                calls.append(call)
                logger.debug(f"Found fetch() call: {call}")

            for match in axios_pattern.finditer(line):
                url = match.group("url")
                method = match.group("method").upper()
                call = FrontendCall(path, i, line, method=method, url=url)
                calls.append(call)
                logger.debug(f"Found axios call: {call}")

            for match in apiclient_pattern.finditer(line):
                url = match.group("url")
                method = match.group("method").upper()
                call = FrontendCall(path, i, line, method=method, url=url)
                calls.append(call)
                logger.debug(f"Found apiClient call: {call}")

    logger.info(f"Frontend scan complete. Total calls found: {len(calls)}")
    return calls


def scan_backend(backend_dir: Path, logger: logging.Logger) -> List[BackendEndpoint]:
    """
    Scan the backend tree for route decorators.

    Heuristics (Python):
    - @app.get("/path")
    - @router.post("/path")
    - @something.put("/path")
    - @app.api_route("/path", methods=["GET","POST"])
    """
    endpoints: List[BackendEndpoint] = []

    logger.info(f"Scanning backend directory: {backend_dir}")
    if not backend_dir.exists():
        logger.warning(f"Backend directory does not exist: {backend_dir}")
        return endpoints

    # Simple decorator pattern: @app.get("/path") or @router.post("/path")
    decorator_pattern = re.compile(
        r"""@(?P<prefix>[A-Za-z_][A-Za-z0-9_\.]*)\.(?P<method>get|post|put|delete|patch|options|head)\s*\(\s*(['"])(?P<path>[^'"]+)\3"""
    )

    # api_route pattern: @app.api_route("/path", methods=["GET","POST"])
    api_route_pattern = re.compile(
        r"""@(?P<prefix>[A-Za-z_][A-Za-z0-9_\.]*)\.api_route\s*\(\s*(['"])(?P<path>[^'"]+)\2\s*,\s*methods\s*=\s*\[(?P<methods>[^\]]+)\]"""
    )

    for path in backend_dir.rglob("*"):
        if not path.is_file() or path.suffix not in BACKEND_EXTENSIONS:
            continue

        logger.debug(f"Scanning backend file: {path}")
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception as e:
            logger.error(f"Failed to read {path}: {e}")
            continue

        for i, line in enumerate(text.splitlines(), start=1):
            for match in decorator_pattern.finditer(line):
                method = match.group("method").upper()
                route_path = match.group("path")
                ep = BackendEndpoint(path, i, method, route_path, raw=line)
                endpoints.append(ep)
                logger.debug(f"Found decorator endpoint: {ep}")

            for match in api_route_pattern.finditer(line):
                methods_raw = match.group("methods")
                route_path = match.group("path")
                # crude method extraction: look for "GET", "POST" etc
                methods = re.findall(r'"(GET|POST|PUT|DELETE|PATCH|OPTIONS|HEAD)"', methods_raw, re.IGNORECASE)
                for m in methods:
                    ep = BackendEndpoint(path, i, m.upper(), route_path, raw=line)
                    endpoints.append(ep)
                    logger.debug(f"Found api_route endpoint: {ep}")

    logger.info(f"Backend scan complete. Total endpoints found: {len(endpoints)}")
    return endpoints


# ---------- Matrix Builder ----------

def build_matrices(
    frontend_calls: List[FrontendCall],
    backend_endpoints: List[BackendEndpoint],
    logger: logging.Logger,
) -> Tuple[
    Dict[str, List[BackendEndpoint]],
    Dict[str, List[FrontendCall]],
    Dict[str, Dict[str, any]],
]:
    """
    Build useful lookup structures and a combined "matrix" keyed by path.

    Returns:
    - backend_by_path
    - frontend_by_path
    - matrix (per-path summary dict)
    """
    backend_by_path: Dict[str, List[BackendEndpoint]] = {}
    for ep in backend_endpoints:
        backend_by_path.setdefault(ep.path, []).append(ep)

    frontend_by_path: Dict[str, List[FrontendCall]] = {}
    for call in frontend_calls:
        frontend_by_path.setdefault(call.path, []).append(call)

    # Build matrix keyed by path strings
    all_paths: Set[str] = set(backend_by_path.keys()) | set(frontend_by_path.keys())
    matrix: Dict[str, Dict[str, any]] = {}

    for path in sorted(all_paths):
        be = backend_by_path.get(path, [])
        fe = frontend_by_path.get(path, [])

        matrix[path] = {
            "backend_methods": sorted({ep.method for ep in be}),
            "backend_count": len(be),
            "frontend_methods": sorted({call.method or "UNKNOWN" for call in fe}),
            "frontend_count": len(fe),
            "has_backend": bool(be),
            "has_frontend": bool(fe),
        }

    logger.info(f"Matrix built for {len(all_paths)} unique paths")
    return backend_by_path, frontend_by_path, matrix


# ---------- Reporting ----------

def write_report(
    reports_dir: Path,
    timestamp: str,
    frontend_calls: List[FrontendCall],
    backend_endpoints: List[BackendEndpoint],
    backend_by_path: Dict[str, List[BackendEndpoint]],
    frontend_by_path: Dict[str, List[FrontendCall]],
    matrix: Dict[str, Dict[str, any]],
    logger: logging.Logger,
) -> Path:
    reports_dir.mkdir(parents=True, exist_ok=True)
    report_path = reports_dir / f"merge_report_{timestamp}.md"

    logger.info(f"Writing report: {report_path}")

    lines: List[str] = []

    lines.append(f"# Merge Intelligence Report")
    lines.append("")
    lines.append(f"- Generated at: `{timestamp}`")
    lines.append(f"- Frontend calls detected: **{len(frontend_calls)}**")
    lines.append(f"- Backend endpoints detected: **{len(backend_endpoints)}**")
    lines.append("")

    # Backend endpoints summary
    lines.append("## Backend Endpoints")
    lines.append("")
    if not backend_endpoints:
        lines.append("_No backend endpoints detected._")
    else:
        lines.append("| Method | Path | File | Line |")
        lines.append("|--------|------|------|------|")
        for ep in sorted(backend_endpoints, key=lambda e: (e.path, e.method)):
            rel_file = ep.file
            lines.append(f"| `{ep.method}` | `{ep.path}` | `{rel_file}` | `{ep.line_no}` |")
    lines.append("")

    # Frontend calls summary
    lines.append("## Frontend HTTP Calls")
    lines.append("")
    if not frontend_calls:
        lines.append("_No frontend HTTP calls detected._")
    else:
        lines.append("| Method | URL/Path | File | Line | Snippet |")
        lines.append("|--------|----------|------|------|---------|")
        for call in sorted(frontend_calls, key=lambda c: (c.path, c.method or "", str(c.file))):
            snippet = call.raw.replace("|", "\\|")
            rel_file = call.file
            lines.append(
                f"| `{call.method or ''}` | `{call.url}` | `{rel_file}` | `{call.line_no}` | `{snippet}` |"
            )
    lines.append("")

    # Matrix summary
    lines.append("## Endpoint Matrix")
    lines.append("")
    lines.append(
        "This table correlates backend endpoints with frontend usage by path. "
        "Paths are taken literally from decorators (backend) and URL strings (frontend)."
    )
    lines.append("")
    lines.append("| Path | BE Methods | FE Methods | BE Count | FE Count | Notes |")
    lines.append("|------|------------|------------|----------|----------|-------|")

    for path, info in sorted(matrix.items(), key=lambda kv: kv[0]):
        be_methods = ", ".join(info["backend_methods"]) or "-"
        fe_methods = ", ".join(info["frontend_methods"]) or "-"
        be_count = info["backend_count"]
        fe_count = info["frontend_count"]

        notes: List[str] = []
        if info["has_backend"] and info["has_frontend"]:
            notes.append("✅ used by both")
        elif info["has_backend"] and not info["has_frontend"]:
            notes.append("⚠️ backend-only (unused by frontend?)")
        elif not info["has_backend"] and info["has_frontend"]:
            notes.append("⚠️ frontend-only (missing backend?)")

        note_str = "; ".join(notes) if notes else ""
        lines.append(
            f"| `{path}` | `{be_methods}` | `{fe_methods}` | `{be_count}` | `{fe_count}` | {note_str} |"
        )

    lines.append("")
    lines.append("## Next Steps Suggestions")
    lines.append("")
    lines.append("- Review **frontend-only** paths for potential missing backend endpoints or wrong URLs.")
    lines.append("- Review **backend-only** paths for dead code or future use.")
    lines.append("- For paths used by both, verify request/response shapes match (this script does not parse JSON schemas yet).")
    lines.append("- Use this report as a starting point for a deeper contract audit and integration tests.")

    report_path.write_text("\n".join(lines), encoding="utf-8")
    logger.info(f"Report written: {report_path}")
    return report_path


# ---------- Main ----------

def main() -> None:
    script_path = Path(__file__).resolve()
    script_dir = script_path.parent

    # Assume repo root is parent of merge/
    repo_root = script_dir.parent
    frontend_dir = repo_root / "frontend"
    backend_dir = repo_root / "backend"

    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")

    logger = setup_logging(script_dir, timestamp)
    logger.info(f"Script path: {script_path}")
    logger.info(f"Repo root:  {repo_root}")
    logger.info(f"Frontend:   {frontend_dir}")
    logger.info(f"Backend:    {backend_dir}")

    try:
        frontend_calls = scan_frontend(frontend_dir, logger)
        backend_endpoints = scan_backend(backend_dir, logger)

        backend_by_path, frontend_by_path, matrix = build_matrices(
            frontend_calls, backend_endpoints, logger
        )

        reports_dir = script_dir / "reports"
        report_path = write_report(
            reports_dir,
            timestamp,
            frontend_calls,
            backend_endpoints,
            backend_by_path,
            frontend_by_path,
            matrix,
            logger,
        )

        logger.info("Merge intelligence gathering complete.")
        logger.info(f"Summary report: {report_path}")

    except Exception as e:
        logger.exception(f"Unexpected error during merge analysis: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
