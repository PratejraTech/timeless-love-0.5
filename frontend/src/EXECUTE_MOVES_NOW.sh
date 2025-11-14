#!/bin/bash

# Execute Documentation Moves
# Run this script from the project root

echo "🚀 Starting documentation organization..."

# Create remaining directories
mkdir -p docs/guides
mkdir -p docs/summaries

# Move Features (8 files)
echo "📁 Moving features documentation..."
mv -v ADMIN_PAGE_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - ADMIN_PAGE_DOCUMENTATION.md already moved or not found"
mv -v FEATURE_DOCK_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - FEATURE_DOCK_DOCUMENTATION.md already moved or not found"
mv -v GUARDRAILS_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - GUARDRAILS_DOCUMENTATION.md already moved or not found"
mv -v LETTER_TO_FUTURE_SELF_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - LETTER_TO_FUTURE_SELF_DOCUMENTATION.md already moved or not found"
mv -v MOMENTS_PAGE_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - MOMENTS_PAGE_DOCUMENTATION.md already moved or not found"
mv -v PROFILE_PAGES_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - PROFILE_PAGES_DOCUMENTATION.md already moved or not found"
mv -v REFLECTIONS_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - REFLECTIONS_DOCUMENTATION.md already moved or not found"
mv -v SOCIAL_MEDIA_SEO_DOCUMENTATION.md docs/features/ 2>/dev/null || echo "  - SOCIAL_MEDIA_SEO_DOCUMENTATION.md already moved or not found"

# Move Brand (3 files)
echo "🎨 Moving brand documentation..."
mv -v BRAND_KIT.md docs/brand/ 2>/dev/null || echo "  - BRAND_KIT.md already moved or not found"
mv -v BRAND_QUICK_REFERENCE.md docs/brand/ 2>/dev/null || echo "  - BRAND_QUICK_REFERENCE.md already moved or not found"
mv -v Attributions.md docs/brand/ 2>/dev/null || echo "  - Attributions.md already moved or not found"

# Move Deployment (7 files)
echo "🚀 Moving deployment documentation..."
mv -v DEPLOYMENT.md docs/deployment/ 2>/dev/null || echo "  - DEPLOYMENT.md already moved or not found"
mv -v DEPLOYMENT_CHECKLIST.md docs/deployment/ 2>/dev/null || echo "  - DEPLOYMENT_CHECKLIST.md already moved or not found"
mv -v DEPLOYMENT_ROADMAP.md docs/deployment/ 2>/dev/null || echo "  - DEPLOYMENT_ROADMAP.md already moved or not found"
mv -v ENVIRONMENT_SETUP.md docs/deployment/ 2>/dev/null || echo "  - ENVIRONMENT_SETUP.md already moved or not found"
mv -v INFRASTRUCTURE.md docs/deployment/ 2>/dev/null || echo "  - INFRASTRUCTURE.md already moved or not found"
mv -v HUBSPOT_EMAIL_SETUP.md docs/deployment/ 2>/dev/null || echo "  - HUBSPOT_EMAIL_SETUP.md already moved or not found"
mv -v SENDPULSE_INTEGRATION.md docs/deployment/ 2>/dev/null || echo "  - SENDPULSE_INTEGRATION.md already moved or not found"

# Move Database (5 files)
echo "🗄️ Moving database documentation..."
mv -v DATABASE_ENTITY_DIAGRAM.md docs/database/ 2>/dev/null || echo "  - DATABASE_ENTITY_DIAGRAM.md already moved or not found"
mv -v DATABASE_RECOMMENDATIONS.md docs/database/ 2>/dev/null || echo "  - DATABASE_RECOMMENDATIONS.md already moved or not found"
mv -v DATABASE_REVIEW_SUMMARY.md docs/database/ 2>/dev/null || echo "  - DATABASE_REVIEW_SUMMARY.md already moved or not found"
mv -v DATA_MODEL_DOCUMENTATION.md docs/database/ 2>/dev/null || echo "  - DATA_MODEL_DOCUMENTATION.md already moved or not found"
mv -v MIGRATION_GUIDE.md docs/database/ 2>/dev/null || echo "  - MIGRATION_GUIDE.md already moved or not found"

# Move Testing (5 files)
echo "🧪 Moving testing documentation..."
mv -v RUN_TESTS.md docs/testing/ 2>/dev/null || echo "  - RUN_TESTS.md already moved or not found"
mv -v TEST_EXECUTION_SUMMARY.md docs/testing/ 2>/dev/null || echo "  - TEST_EXECUTION_SUMMARY.md already moved or not found"
mv -v TEST_REPORT.md docs/testing/ 2>/dev/null || echo "  - TEST_REPORT.md already moved or not found"
mv -v VALIDATION_REPORT.md docs/testing/ 2>/dev/null || echo "  - VALIDATION_REPORT.md already moved or not found"
mv -v TEST_DATA_COMPLETE.md docs/testing/ 2>/dev/null || echo "  - TEST_DATA_COMPLETE.md already moved or not found"

# Move Guides (5 files)
echo "📖 Moving guides documentation..."
mv -v QUICK_START.md docs/guides/ 2>/dev/null || echo "  - QUICK_START.md already moved or not found"
mv -v QUICK_REFERENCE.md docs/guides/ 2>/dev/null || echo "  - QUICK_REFERENCE.md already moved or not found"
mv -v QUICK_SETUP_COMING_SOON.md docs/guides/ 2>/dev/null || echo "  - QUICK_SETUP_COMING_SOON.md already moved or not found"
mv -v NAVIGATION_GUIDE.md docs/guides/ 2>/dev/null || echo "  - NAVIGATION_GUIDE.md already moved or not found"
mv -v COMING_SOON_SETUP.md docs/guides/ 2>/dev/null || echo "  - COMING_SOON_SETUP.md already moved or not found"

# Move Summaries (6 files)
echo "📊 Moving summaries documentation..."
mv -v SYSTEM_SUMMARY.md docs/summaries/ 2>/dev/null || echo "  - SYSTEM_SUMMARY.md already moved or not found"
mv -v IMPLEMENTATION_SUMMARY.md docs/summaries/ 2>/dev/null || echo "  - IMPLEMENTATION_SUMMARY.md already moved or not found"
mv -v DELIVERABLES_SUMMARY.md docs/summaries/ 2>/dev/null || echo "  - DELIVERABLES_SUMMARY.md already moved or not found"
mv -v PRE_LAUNCH_SUMMARY.md docs/summaries/ 2>/dev/null || echo "  - PRE_LAUNCH_SUMMARY.md already moved or not found"
mv -v FIXES_SUMMARY.md docs/summaries/ 2>/dev/null || echo "  - FIXES_SUMMARY.md already moved or not found"
mv -v DOCUMENTATION_ORGANIZATION_COMPLETE.md docs/summaries/ 2>/dev/null || echo "  - DOCUMENTATION_ORGANIZATION_COMPLETE.md already moved or not found"

# Move Archive (6 files)
echo "📦 Moving archive documentation..."
mv -v COMING_SOON_COMPLETE.md docs/archive/ 2>/dev/null || echo "  - COMING_SOON_COMPLETE.md already moved or not found"
mv -v COMING_SOON_REDIRECTS_COMPLETE.md docs/archive/ 2>/dev/null || echo "  - COMING_SOON_REDIRECTS_COMPLETE.md already moved or not found"
mv -v CRITICAL_ACTIONS_COMPLETED.md docs/archive/ 2>/dev/null || echo "  - CRITICAL_ACTIONS_COMPLETED.md already moved or not found"
mv -v IMPLEMENTATION_COMPLETE.md docs/archive/ 2>/dev/null || echo "  - IMPLEMENTATION_COMPLETE.md already moved or not found"
mv -v MOMENTS_INTEGRATION_COMPLETE.md docs/archive/ 2>/dev/null || echo "  - MOMENTS_INTEGRATION_COMPLETE.md already moved or not found"
mv -v OPTIMIZATION_COMPLETE.md docs/archive/ 2>/dev/null || echo "  - OPTIMIZATION_COMPLETE.md already moved or not found"

# Move helper files to docs
echo "📝 Moving helper documentation..."
mv -v MOVE_DOCS_SUMMARY.md docs/ 2>/dev/null || echo "  - MOVE_DOCS_SUMMARY.md already moved or not found"
mv -v DOCUMENTATION_MOVE_INSTRUCTIONS.md docs/ 2>/dev/null || echo "  - DOCUMENTATION_MOVE_INSTRUCTIONS.md already moved or not found"
mv -v DOCS_ORGANIZATION_COMPLETE_SUMMARY.md docs/ 2>/dev/null || echo "  - DOCS_ORGANIZATION_COMPLETE_SUMMARY.md already moved or not found"

echo ""
echo "✅ All documentation files moved!"
echo ""
echo "📊 Verification:"
echo "  Root MD files remaining:"
ls -1 *.md 2>/dev/null | wc -l
echo ""
echo "  Docs folder MD files:"
find docs -name "*.md" 2>/dev/null | wc -l
echo ""
echo "✨ Documentation organization complete!"
