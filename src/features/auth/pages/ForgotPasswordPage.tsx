import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { forgotPasswordSchema, ForgotPasswordSchemaType } from '../schemas';
import { authApi } from '../api';
import { AuthField } from '../components/AuthField';
import { AuthHeading, authLink, AuthNotice, AuthSubmit } from '../components/AuthParts';
import { getErrorMessage } from '../../../lib/apiError';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordSchemaType>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordSchemaType) => {
    setIsLoading(true);
    setServerError(null);
    setSuccessMessage(null);
    try {
      await authApi.forgotPassword(data.email);
      setSuccessMessage('If an account with that email exists, a reset code is on its way. Check your spam folder too.');
      setTimeout(() => {
        navigate('/reset-password', { state: { email: data.email } });
      }, 2000);
    } catch (err: unknown) {
      setServerError(getErrorMessage(err, 'Failed to process password reset. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AuthHeading title="Forgot password?">Enter your email address and we will send you a reset code.</AuthHeading>

      {successMessage && <AuthNotice kind="success">{successMessage}</AuthNotice>}
      {serverError && <AuthNotice kind="error">{serverError}</AuthNotice>}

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
        <AuthSubmit loading={isLoading} loadingText="Sending request...">
          Send reset code
        </AuthSubmit>
      </form>

      <p className="mt-6">
        Remembered it?{' '}
        <Link to="/login" className={authLink}>
          Back to sign in
        </Link>
      </p>
    </>
  );
};
