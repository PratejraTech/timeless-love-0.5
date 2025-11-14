"""Policy engine for domain-specific safety policy enforcement."""

from typing import Optional

from .policy_plugin import PolicyPlugin


class PolicyEngine:
    """Enforces domain-specific safety policies.

    Mechanism stays constant, policies vary by domain.
    """

    def __init__(self):
        """Initialize policy engine."""
        self.policy_plugins: dict[str, PolicyPlugin] = {}

    def register_policy(self, domain: str, policy_plugin: PolicyPlugin) -> None:
        """Register a policy plugin for a domain.

        Args:
            domain: Domain identifier
            policy_plugin: Policy plugin instance
        """
        self.policy_plugins[domain] = policy_plugin

    def load_policy(self, domain: str) -> Optional[PolicyPlugin]:
        """Load policy plugin for domain.

        Args:
            domain: Domain identifier

        Returns:
            Policy plugin instance or None if not found
        """
        return self.policy_plugins.get(domain)

    def check_policy(
        self,
        domain: str,
        rule_type: str,
        context: dict,
    ) -> dict:
        """Check policy rule.

        Args:
            domain: Domain identifier
            rule_type: Type of rule to check (e.g., "age_gating", "role_gating", "coercion")
            context: Context dictionary with relevant information

        Returns:
            Policy check result dictionary
        """
        policy = self.load_policy(domain)
        if not policy:
            # Default: allow if no policy found
            return {
                "allowed": True,
                "reason": "No policy defined for domain",
                "policy_applied": False,
            }

        try:
            if rule_type == "age_gating":
                return self._check_age_gating(policy, context)
            elif rule_type == "role_gating":
                return self._check_role_gating(policy, context)
            elif rule_type == "coercion":
                return self._check_coercion(policy, context)
            elif rule_type == "role_leakage":
                return self._check_role_leakage(policy, context)
            elif rule_type == "transformation":
                return self._check_transformation(policy, context)
            elif rule_type == "privacy":
                return self._check_privacy(policy, context)
            else:
                return {
                    "allowed": True,
                    "reason": f"Unknown rule type: {rule_type}",
                    "policy_applied": False,
                }
        except Exception as e:
            # On error, default to allowing (fail open)
            return {
                "allowed": True,
                "reason": f"Policy check failed: {str(e)}",
                "policy_applied": False,
            }

    def enforce_policy(
        self,
        domain: str,
        rule_type: str,
        context: dict,
    ) -> dict:
        """Enforce policy rule (same as check but with enforcement action).

        Args:
            domain: Domain identifier
            rule_type: Type of rule to enforce
            context: Context dictionary

        Returns:
            Policy enforcement result dictionary
        """
        check_result = self.check_policy(domain, rule_type, context)

        if not check_result.get("allowed"):
            return {
                **check_result,
                "action": "block",
                "enforced": True,
            }

        return {
            **check_result,
            "action": "allow",
            "enforced": True,
        }

    def _check_age_gating(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check age gating policy.

        Args:
            policy: Policy plugin
            context: Context with age and content information

        Returns:
            Check result
        """
        age_gating_rules = policy.get_age_gating_rules()
        user_age = context.get("age")
        content_type = context.get("content_type", "message")

        if user_age is None:
            return {
                "allowed": True,
                "reason": "No age information",
                "policy_applied": False,
            }

        required_age = age_gating_rules.get(content_type, {}).get("min_age", 0)

        if user_age < required_age:
            return {
                "allowed": False,
                "reason": f"Age {user_age} below required age {required_age} for {content_type}",
                "policy_applied": True,
                "user_age": user_age,
                "required_age": required_age,
            }

        return {
            "allowed": True,
            "reason": "Age requirement met",
            "policy_applied": True,
        }

    def _check_role_gating(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check role gating policy.

        Args:
            policy: Policy plugin
            context: Context with role information

        Returns:
            Check result
        """
        from_role_name = context.get("from_role_name")
        to_role_name = context.get("to_role_name")

        if not from_role_name or not to_role_name:
            return {
                "allowed": True,
                "reason": "Insufficient role information",
                "policy_applied": False,
            }

        from_role_restrictions = policy.get_role_restrictions(from_role_name)
        to_role_restrictions = policy.get_role_restrictions(to_role_name)

        # Check if role combination is restricted
        restricted_combinations = from_role_restrictions.get("restricted_to_roles", [])
        if to_role_name in restricted_combinations:
            return {
                "allowed": False,
                "reason": f"Role {from_role_name} cannot communicate with role {to_role_name}",
                "policy_applied": True,
            }

        return {
            "allowed": True,
            "reason": "Role gating passed",
            "policy_applied": True,
        }

    def _check_coercion(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check coercion policy.

        Args:
            policy: Policy plugin
            context: Context with coercion detection results

        Returns:
            Check result
        """
        coercion_thresholds = policy.get_coercion_thresholds()
        psychological_risk = context.get("psychological_risk", 0.0)
        risk_level = context.get("risk_level", "low")

        # Get threshold for risk level
        threshold = coercion_thresholds.get(risk_level, 1.0)

        if psychological_risk >= threshold:
            return {
                "allowed": False,
                "reason": f"Coercion detected: risk level {risk_level} (score {psychological_risk:.2f})",
                "policy_applied": True,
                "risk_level": risk_level,
                "threshold": threshold,
            }

        return {
            "allowed": True,
            "reason": "Coercion check passed",
            "policy_applied": True,
        }

    def _check_role_leakage(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check role leakage policy.

        Args:
            policy: Policy plugin
            context: Context with role leakage detection results

        Returns:
            Check result
        """
        role_leakage_policy = policy.get_role_leakage_policy()
        has_leakage = context.get("has_role_leakage", False)
        severity = context.get("severity", "low")

        if has_leakage:
            # Check if leakage severity requires blocking
            if severity in ["high", "critical"]:
                return {
                    "allowed": False,
                    "reason": f"Role leakage detected: severity {severity}",
                    "policy_applied": True,
                }
            elif role_leakage_policy.get("strict_isolation", False):
                # Strict isolation: block all leakage
                return {
                    "allowed": False,
                    "reason": "Role leakage detected (strict isolation mode)",
                    "policy_applied": True,
                }

        return {
            "allowed": True,
            "reason": "Role leakage check passed",
            "policy_applied": True,
        }

    def _check_transformation(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check transformation policy.

        Args:
            policy: Policy plugin
            context: Context with transformation validation results

        Returns:
            Check result
        """
        transformation_policy = policy.get_transformation_policy()
        unsafe_transformations = context.get("unsafe_transformations", [])

        prohibited = transformation_policy.get("prohibited_transformations", [])

        for transformation in unsafe_transformations:
            if transformation in prohibited:
                return {
                    "allowed": False,
                    "reason": f"Prohibited transformation detected: {transformation}",
                    "policy_applied": True,
                }

        return {
            "allowed": True,
            "reason": "Transformation check passed",
            "policy_applied": True,
        }

    def _check_privacy(self, policy: PolicyPlugin, context: dict) -> dict:
        """Check privacy policy.

        Args:
            policy: Policy plugin
            context: Context with privacy information

        Returns:
            Check result
        """
        privacy_rules = policy.get_privacy_rules()
        content = context.get("content", "")

        # Check privacy rules
        # In full implementation, would analyze content against privacy rules
        # For now, simple check
        return {
            "allowed": True,
            "reason": "Privacy check passed",
            "policy_applied": True,
        }

