import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { KeyRound, LogOut, ShieldAlert, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userApi } from '../api/user.api';
import { authApi } from '../api/auth.api';
import { getErrorMessage } from '../utils/helpers';
import FormField from '../components/ui/FormField';
import Avatar from '../components/ui/Avatar';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Badge from '../components/ui/Badge';

const PASSWORD_PATTERN = {
  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
  message: 'Must include an uppercase letter, a lowercase letter, and a number',
};

const Profile = () => {
  const { user, updateUserInState, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);

  const profileForm = useForm({
    defaultValues: { name: user?.name || '', avatar: user?.avatar || '' },
  });

  const passwordForm = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onProfileSubmit = async (formValues) => {
    try {
      const { data } = await userApi.updateProfile(formValues);
      updateUserInState(data.data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const onPasswordSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      toast.success('Password changed. Please log in again.');
      passwordForm.reset();
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleLogoutAll = async () => {
    try {
      await authApi.logoutAll();
      toast.success('Logged out of all devices');
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeactivate = async () => {
    try {
      await userApi.deactivateAccount();
      toast.success('Account deactivated');
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div id="settings" className="mx-auto max-w-2xl px-4 py-8 md:px-8">
      <h1 className="font-display text-2xl font-semibold text-ink-800">Profile &amp; Settings</h1>
      <p className="mt-1 text-sm text-ink-400">Manage your account details and security.</p>

      <div className="index-card mt-6 p-5">
        <div className="flex items-center gap-4">
          <Avatar user={user} size="lg" />
          <div>
            <p className="font-display text-lg font-semibold text-ink-800">{user?.name}</p>
            <p className="text-sm text-ink-400">{user?.email}</p>
            <Badge variant="amber" className="mt-1.5">
              {user?.role}
            </Badge>
          </div>
        </div>

        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="mt-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-paper-200 pb-2">
            <User size={15} className="text-ink-300" />
            <h2 className="text-sm font-semibold text-ink-700">Basic information</h2>
          </div>

          <FormField
            label="Full name"
            htmlFor="name"
            error={profileForm.formState.errors.name?.message}
            required
          >
            <input
              id="name"
              type="text"
              className="input-field"
              {...profileForm.register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'Must be at least 2 characters' },
              })}
            />
          </FormField>

          <FormField label="Avatar URL (optional)" htmlFor="avatar" hint="Paste a link to an image">
            <input
              id="avatar"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              className="input-field"
              {...profileForm.register('avatar')}
            />
          </FormField>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileForm.formState.isSubmitting}
              className="btn-accent"
            >
              {profileForm.formState.isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      <div className="index-card mt-5 p-5">
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-paper-200 pb-2">
            <KeyRound size={15} className="text-ink-300" />
            <h2 className="text-sm font-semibold text-ink-700">Change password</h2>
          </div>

          <FormField
            label="Current password"
            htmlFor="currentPassword"
            error={passwordForm.formState.errors.currentPassword?.message}
            required
          >
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className="input-field"
              {...passwordForm.register('currentPassword', { required: 'Required' })}
            />
          </FormField>

          <FormField
            label="New password"
            htmlFor="newPassword"
            error={passwordForm.formState.errors.newPassword?.message}
            required
          >
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className="input-field"
              {...passwordForm.register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'Must be at least 8 characters' },
                pattern: PASSWORD_PATTERN,
              })}
            />
          </FormField>

          <FormField
            label="Confirm new password"
            htmlFor="confirmPassword"
            error={passwordForm.formState.errors.confirmPassword?.message}
            required
          >
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className="input-field"
              {...passwordForm.register('confirmPassword', {
                required: 'Required',
                validate: (value) =>
                  value === passwordForm.watch('newPassword') || 'Passwords do not match',
              })}
            />
          </FormField>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="btn-accent"
            >
              {passwordForm.formState.isSubmitting ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>

      <div className="index-card mt-5 p-5">
        <div className="flex items-center gap-2 border-b border-paper-200 pb-2">
          <ShieldAlert size={15} className="text-ink-300" />
          <h2 className="text-sm font-semibold text-ink-700">Account security</h2>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-ink-700">Log out everywhere</p>
            <p className="text-xs text-ink-400">Sign out of all devices and browser sessions.</p>
          </div>
          <button type="button" onClick={handleLogoutAll} className="btn-secondary shrink-0">
            <LogOut size={14} /> Log out all
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-paper-200 pt-4">
          <div>
            <p className="text-sm font-medium text-coral-500">Deactivate account</p>
            <p className="text-xs text-ink-400">Your account will be disabled immediately.</p>
          </div>
          <button
            type="button"
            onClick={() => setIsDeactivateOpen(true)}
            className="btn-danger shrink-0"
          >
            Deactivate
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeactivateOpen}
        onClose={() => setIsDeactivateOpen(false)}
        onConfirm={handleDeactivate}
        title="Deactivate your account?"
        message="You will be logged out and won't be able to log back in until reactivated by an administrator."
        confirmLabel="Deactivate"
      />
    </div>
  );
};

export default Profile;
