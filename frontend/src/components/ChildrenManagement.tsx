import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import { UserPlus, Mail, CheckCircle2, Clock, X, RefreshCw } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

interface Child {
  id: string;
  displayName: string;
  dateOfBirth: string;
  status: 'active' | 'pending_parent';
  createdAt: string;
}

interface Invitation {
  id: string;
  childEmail: string;
  childName: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: string;
  expiresAt: string;
}

interface ChildrenManagementProps {
  accessToken: string;
}

export function ChildrenManagement({ accessToken }: ChildrenManagementProps) {
  const [children, setChildren] = useState<Child[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    childName: '',
    childEmail: '',
    message: '',
  });

  useEffect(() => {
    loadChildren();
    loadInvitations();
  }, []);

  const loadChildren = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-children`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Silently fail if user is not a parent - this is expected
        if (data.error?.includes('Only parents')) {
          return;
        }
        console.error('Failed to load children:', data.error);
        return;
      }

      setChildren(data.children || []);
    } catch (err) {
      console.error('Error loading children:', err);
    }
  };

  const loadInvitations = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-invitations`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        // Silently fail if user is not a parent - this is expected
        if (data.error?.includes('Only parents')) {
          return;
        }
        console.error('Failed to load invitations:', data.error);
        return;
      }

      setInvitations(data.invitations || []);
    } catch (err) {
      console.error('Error loading invitations:', err);
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSendInvitation = async () => {
    setError('');
    setSuccess('');

    if (!inviteForm.childName.trim()) {
      setError('Please enter child\'s name');
      return;
    }

    if (!validateEmail(inviteForm.childEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/invite-child`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            childName: inviteForm.childName,
            childEmail: inviteForm.childEmail,
            message: inviteForm.message || `Join me on Timeless Love to receive precious memories!`,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to send invitation');
        setIsLoading(false);
        return;
      }

      setSuccess(`Invitation sent to ${inviteForm.childEmail}!`);
      setInviteForm({ childName: '', childEmail: '', message: '' });
      setShowInviteDialog(false);
      
      // Refresh invitations list
      await loadInvitations();
    } catch (err) {
      console.error('Invitation error:', err);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/cancel-invitation`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ invitationId }),
        }
      );

      if (response.ok) {
        setSuccess('Invitation cancelled');
        await loadInvitations();
      }
    } catch (err) {
      console.error('Error cancelling invitation:', err);
    }
  };

  const activeChildren = children.filter(child => child.status === 'active');
  const pendingChildren = children.filter(child => child.status === 'pending_parent');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl text-foreground">My Children</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your children's accounts and send invitations
          </p>
        </div>
        <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
          <DialogTrigger asChild>
            <Button className="bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Child
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Your Child</DialogTitle>
              <DialogDescription>
                Send an invitation email to your child to join Timeless Love
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label htmlFor="childName">Child's Name</Label>
                <Input
                  id="childName"
                  placeholder="Enter child's name"
                  value={inviteForm.childName}
                  onChange={(e) => setInviteForm({ ...inviteForm, childName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="childEmail">Child's Email</Label>
                <Input
                  id="childEmail"
                  type="email"
                  placeholder="child@email.com"
                  value={inviteForm.childEmail}
                  onChange={(e) => setInviteForm({ ...inviteForm, childEmail: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="message">Personal Message (Optional)</Label>
                <Input
                  id="message"
                  placeholder="Add a personal message"
                  value={inviteForm.message}
                  onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                />
              </div>
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                  {error}
                </div>
              )}
              <Button
                onClick={handleSendInvitation}
                disabled={isLoading}
                className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white"
              >
                {isLoading ? 'Sending...' : 'Send Invitation'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Success Message */}
      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">Success</AlertTitle>
          <AlertDescription className="text-green-700">{success}</AlertDescription>
        </Alert>
      )}

      {/* Active Children */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Active Children ({activeChildren.length})
          </CardTitle>
          <CardDescription>
            Children with active accounts connected to you
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeChildren.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No active children yet. Invite your children to join!
            </p>
          ) : (
            <div className="space-y-3">
              {activeChildren.map((child) => (
                <div
                  key={child.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg bg-background"
                >
                  <div>
                    <p className="text-foreground">{child.displayName}</p>
                    <p className="text-sm text-muted-foreground">
                      Born: {new Date(child.dateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                    Active
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Invitations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-600" />
            Pending Invitations ({invitations.filter(inv => inv.status === 'pending').length})
          </CardTitle>
          <CardDescription>
            Invitations waiting to be accepted
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invitations.filter(inv => inv.status === 'pending').length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No pending invitations
            </p>
          ) : (
            <div className="space-y-3">
              {invitations
                .filter(inv => inv.status === 'pending')
                .map((invitation) => (
                  <div
                    key={invitation.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg bg-background"
                  >
                    <div>
                      <p className="text-foreground">{invitation.childName}</p>
                      <p className="text-sm text-muted-foreground">{invitation.childEmail}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Sent {new Date(invitation.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancelInvitation(invitation.id)}
                      >
                        <X className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Children (Awaiting Parent Approval) */}
      {pendingChildren.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Pending Verification ({pendingChildren.length})
            </CardTitle>
            <CardDescription>
              Children who signed up using your email, awaiting approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingChildren.map((child) => (
                <div
                  key={child.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg bg-background"
                >
                  <div>
                    <p className="text-foreground">{child.displayName}</p>
                    <p className="text-sm text-muted-foreground">
                      Signed up {new Date(child.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-orange-50 text-orange-800 border-orange-200">
                    Pending
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          onClick={() => {
            loadChildren();
            loadInvitations();
          }}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>
    </div>
  );
}