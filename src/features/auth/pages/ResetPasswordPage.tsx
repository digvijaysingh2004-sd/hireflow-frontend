import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { resetPasswordSchema, ResetPasswordSchemaType } from '../schemas';
import { authApi } from '../api';
import { AuthField } from '../components/AuthField';
import { AuthHeading, authLink, AuthNotice, AuthSubmit } from '../components/AuthParts';
import { getErrorMessage } from '../../../lib/apiError';

export const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const prefilledEmail = (location.state as { email?: string })?.email || '';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordSchemaType>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: prefilledEmail,
      otp: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (prefilledEmail) {
      setValue('email', prefilledEmail);
    }
  }, [prefilledEmail, setValue]);

  const onSubmit = async (data: ResetPasswordSchemaType) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const { confirmPassword: _, ...payload } = data;
      await authApi.resetPassword(payload);
      setIsSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: unknown) {
      setServerError(
        getErrorMessage(err, 'Failed to reset password. Check your OTP and try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AuthHeading title="New password">Enter the six-digit code from your email and choose a new password.</AuthHeading>

      {isSuccess && (
        <AuthNotice kind="success">
          <strong className="block font-semibold">Password changed</strong>
          Taking you to the sign-in page...
        </AuthNotice>
      )}
      {serverError && <AuthNotice kind="error">{serverError}</AuthNotice>}

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <AuthField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="candidate@example.com"
          icon={<Mail />}
          error={errors.email?.message}
          {...register('email')}
        />
        <AuthField
          label="Reset code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          className="text-center font-display text-2xl tracking-[0.4em]"
          error={errors.otp?.message}
          {...register('otp')}
        />
        <AuthField
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          icon={<Lock />}
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <AuthField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          icon={<Lock />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <div className="pt-2">
          <AuthSubmit loading={isLoading} disabled={isSuccess} loadingText="Resetting password...">
            Reset password
          </AuthSubmit>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <span>
          No code?{' '}
          <Link to="/forgot-password" className={authLink}>
            Request a new one
          </Link>
        </span>
        <Link to="/login" className={authLink}>
          Back to sign in
        </Link>
      </div>
    </>
  );
};
