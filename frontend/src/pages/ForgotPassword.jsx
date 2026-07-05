import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { authApi } from '../api/auth.api';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/helpers';
import FormField from '../components/ui/FormField';

const ForgotPassword = () => {
  const { toast } = useToast();
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    try {
      await authApi.forgotPassword(email);
      setIsSent(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isSent) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-50 text-sage-500">
          <MailCheck size={26} />
        </div>
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink-800">Check your inbox</h2>
        <p className="mt-2 text-sm text-ink-400">
          If an account exists with that email, we've sent a link to reset your password. It
          expires in 10 minutes.
        </p>
        <Link to="/login" className="btn-secondary mt-6 inline-flex">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-ink-800">Reset your password</h2>
      <p className="mt-1.5 text-sm text-ink-400">
        Enter your email and we'll send you a link to reset it.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-4">
        <FormField label="Email" htmlFor="email" error={errors.email?.message} required>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="input-field"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
            })}
          />
        </FormField>

        <button type="submit" disabled={isSubmitting} className="btn-accent w-full mt-1">
          {isSubmitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-400">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-ink-700 hover:text-amber-600">
          Log in
        </Link>
      </p>
    </div>
  );
};

export default ForgotPassword;
