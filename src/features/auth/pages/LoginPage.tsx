import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { loginSchema, LoginSchemaType } from '../schemas';
import { useAuth } from '../hooks/useAuth';
import { AuthField } from '../components/AuthField';
import { AuthHeading, authLink, AuthNotice, AuthSubmit } from '../components/AuthParts';

export const LoginPage: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuth();

  // The error is shared between the auth pages; do not show one left by another page
  useEffect(() => clearError(), [clearError]);

  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const fromLocation = (location.state as { from?: { pathname?: string; search?: string } })?.from;
  const from = `${fromLocation?.pathname || '/'}${fromLocation?.search || ''}`;

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setServerError(null);
    clearError();
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setServerError(
        err instanceof Error ? err.message : 'Invalid credentials. Please check your email and password.'
      );
    }
  };

  return (
    <>
      <AuthHeading title="Welcome back">Sign in to pick up where you left off.</AuthHeading>

      {(serverError || error) && (
        <AuthNotice kind="error">
          {serverError || error}
          {/not verified/i.test(serverError || error || '') && (
            <Link to="/verify-email" state={{ email: getValues('email') }} className="mt-1 block font-bold underline">
              Verify your email
            </Link>
          )}
        </AuthNotice>
      )}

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
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          icon={<Lock />}
          hint={
            <Link to="/forgot-password" className="font-medium text-ember-700 hover:underline">
              Forgot?
            </Link>
          }
          error={errors.password?.message}
          {...register('password')}
        />
        <AuthSubmit loading={isLoading} loadingText="Signing in...">
          Sign In
        </AuthSubmit>
      </form>

      <p className="mt-6">
        New here?{' '}
        <Link to="/register" className={authLink}>
          Create a candidate account
        </Link>
      </p>
    </>
  );
};
