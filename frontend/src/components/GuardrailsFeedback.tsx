import { AlertCircle, Shield, CheckCircle, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface GuardrailsFeedbackProps {
  error?: {
    error: string;
    reasons?: string[];
    suggestions?: string[];
    categories?: Record<string, boolean>;
    moderation?: any;
  };
  onDismiss?: () => void;
}

export function GuardrailsFeedback({ error, onDismiss }: GuardrailsFeedbackProps) {
  if (!error) return null;

  const flaggedCategories = error.categories 
    ? Object.entries(error.categories)
        .filter(([_, flagged]) => flagged)
        .map(([category]) => category)
    : [];

  return (
    <Alert variant="destructive" className="mb-4">
      <Shield className="h-4 w-4" />
      <AlertTitle className="flex items-center gap-2">
        <XCircle className="w-5 h-5" />
        Content Safety Check Failed
      </AlertTitle>
      <AlertDescription>
        <div className="mt-2 space-y-3">
          <p className="font-medium">{error.error}</p>
          
          {error.reasons && error.reasons.length > 0 && (
            <div>
              <p className="text-sm font-semibold mb-1">Issues detected:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {error.reasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {flaggedCategories.length > 0 && (
            <div>
              <p className="text-sm font-semibold mb-2">Flagged categories:</p>
              <div className="flex flex-wrap gap-2">
                {flaggedCategories.map((category) => (
                  <Badge key={category} variant="destructive" className="text-xs">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {error.suggestions && error.suggestions.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-md border border-blue-200 dark:border-blue-800">
              <p className="text-sm font-semibold mb-2 text-blue-900 dark:text-blue-100">
                💡 Suggestions:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800 dark:text-blue-200">
                {error.suggestions.map((suggestion, idx) => (
                  <li key={idx}>{suggestion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}

interface GuardrailsStatusProps {
  isValidating: boolean;
  isValid?: boolean;
}

export function GuardrailsStatus({ isValidating, isValid }: GuardrailsStatusProps) {
  if (isValidating) {
    return (
      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-blue-900 dark:text-blue-100">
            <Shield className="w-4 h-4 animate-pulse" />
            Validating Content Safety...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-blue-800 dark:text-blue-200">
            Checking for inappropriate content and age-appropriate material...
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  if (isValid) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
        <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
        <AlertTitle className="text-green-900 dark:text-green-100">
          Content Safety Check Passed
        </AlertTitle>
        <AlertDescription className="text-green-800 dark:text-green-200">
          Your content is safe and appropriate for sharing with your children.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}

interface SafetyBadgeProps {
  type: 'text' | 'image' | 'video';
  verified?: boolean;
}

export function SafetyBadge({ type, verified }: SafetyBadgeProps) {
  if (!verified) return null;

  return (
    <Badge 
      variant="outline" 
      className="bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-800 dark:text-green-300"
    >
      <Shield className="w-3 h-3 mr-1" />
      {type === 'text' ? 'Text Verified' : 
       type === 'image' ? 'Image Verified' : 
       'Video Verified'}
    </Badge>
  );
}

interface AgeGateIndicatorProps {
  mode: 'immediate' | 'timed' | 'age_unlock';
  releaseDate?: string;
  unlockAge?: string;
  childAge?: number;
}

export function AgeGateIndicator({ mode, releaseDate, unlockAge, childAge }: AgeGateIndicatorProps) {
  if (mode === 'immediate') {
    return (
      <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700">
        <CheckCircle className="w-3 h-3 mr-1" />
        Available Now
      </Badge>
    );
  }

  if (mode === 'timed' && releaseDate) {
    const releaseDateTime = new Date(releaseDate);
    const now = new Date();
    const isReleased = releaseDateTime <= now;

    if (isReleased) {
      return (
        <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700">
          <CheckCircle className="w-3 h-3 mr-1" />
          Released
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="bg-amber-50 border-amber-200 text-amber-700">
        <AlertCircle className="w-3 h-3 mr-1" />
        Scheduled: {releaseDateTime.toLocaleDateString()}
      </Badge>
    );
  }

  if (mode === 'age_unlock' && unlockAge) {
    const requiredAge = parseInt(unlockAge);
    const meetsRequirement = childAge !== undefined && childAge >= requiredAge;

    if (meetsRequirement) {
      return (
        <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700">
          <CheckCircle className="w-3 h-3 mr-1" />
          Age Requirement Met
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="bg-amber-50 border-amber-200 text-amber-700">
        <AlertCircle className="w-3 h-3 mr-1" />
        Unlocks at Age {requiredAge}
      </Badge>
    );
  }

  return null;
}

interface PrivacyIndicatorProps {
  isPrivate?: boolean;
  familyOnly?: boolean;
}

export function PrivacyIndicator({ isPrivate = true, familyOnly = true }: PrivacyIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="bg-purple-50 border-purple-200 text-purple-700">
        <Shield className="w-3 h-3 mr-1" />
        {isPrivate ? 'Private' : 'Shared'}
      </Badge>
      {familyOnly && (
        <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700">
          Family Only
        </Badge>
      )}
    </div>
  );
}
