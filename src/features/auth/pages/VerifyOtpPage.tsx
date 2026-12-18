import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Mail, RefreshCw } from 'lucide-react';
import { verifyOtpSchema, VerifyOtpSchemaType } from '../schemas';
import { useAuth } from '../hooks/useAuth';
import { AuthField } from '../components/AuthField';
import { AuthHeading, authLink, AuthNotice, AuthSubmit } from '../components/AuthParts';
import { authApi } from '../api';
import { getErrorMessage } from '../../../lib/apiError';

export const VerifyOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, isLoading, error, clearError } = useAuth();

  // The error is shared between the auth pages; do not show one left by another page
  useEffect(() => clearError(), [clearError]);


  const state = location.state as { email?: string; emailSent?: boolean } | null;
  const prefilledEmail = state?.email || '';

  const [resendMessage, setResendMessage] = useState<string | null>(
    state?.emailSent === false
      ? 'Your account was created, but we could not send the verification email. Use "Resend OTP Code" below to try again.'
      : null
  );
  const [isResending, setIsResending] = useState<boolean>(false);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<VerifyOtpSchemaType>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: prefilledEmail,
      otp: '',
    },
  });

  useEffect(() => {
    if (prefilledEmail) {
      setValue('email', prefilledEmail);
    }
  }, [prefilledEmail, setValue]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setInterval(() => setResendCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const onSubmit = async (data: VerifyOtpSchemaType) => {
    clearError();
    setResendMessage(null);
    try {
      const success = await verifyOtp(data);
      if (success) {
        setIsSuccess(true);
        setTimeout(() => navigate('/login'), 2500);
      }
    } catch {
      // handled by AuthContext error state
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !(await trigger('email'))) return;
    const email = getValues('email');
    setResendMessage(null);
    setIsResending(true);
    try {
      await authApi.resendOtp(email);
      setResendMessage('If this account still needs verification, a new code is on its way. Check your spam folder too.');
      setResendCooldown(30);
    } catch (err: unknown) {
      setResendMessage(getErrorMessage(err, 'Failed to resend OTP code.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      <AuthHeading title="Email Verification">Enter the six-digit code we sent to your email.</AuthHeading>

      {isSuccess && (
        <AuthNotice kind="success">
          <strong className="block font-semibold">Email verified</strong>
          Taking you to the sign-in page...
        </AuthNotice>
      )}
      {error && <AuthNotice kind="error">{error}</AuthNotice>}
      {resendMessage && <AuthNotice kind="info">{resendMessage}</AuthNotice>}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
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
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          className="text-center font-display text-2xl tracking-[0.4em]"
          error={errors.otp?.message}
          {...register('otp')}
        />
        <AuthSubmit loading={isLoading} disabled={isSuccess} loadingText="Verifying code...">
          Verify email
        </AuthSubmit>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleResend}
          disabled={isResending || resendCooldown > 0}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold hover:text-ember-700 disabled:text-brand-500"
        >
          <RefreshCw className={`h-4 w-4 ${isResending ? 'animate-spin' : ''}`} />
          {isResending ? 'Sending...' : resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP Code'}
        </button>
        <Link to="/login" className={authLink}>
          Back to sign in
        </Link>
      </div>
    </>
  );
};
