import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon } from 'lucide-react';
import { registerSchema, RegisterSchemaInput, RegisterSchemaType } from '../schemas';
import { useAuth } from '../hooks/useAuth';
import { AuthField } from '../components/AuthField';
import { AuthHeading, authLink, AuthNotice, AuthSubmit } from '../components/AuthParts';

export const RegisterPage: React.FC = () => {
  const { register: registerUser, isLoading, error, clearError } = useAuth();

  // The error is shared between the auth pages; do not show one left by another page
  useEffect(() => clearError(), [clearError]);

  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaInput, unknown, RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'Candidate',
    },
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setServerError(null);
    clearError();
    try {
      const emailSent = await registerUser(data);
      navigate('/verify-email', { state: { email: data.email, emailSent } });
    } catch (err: unknown) {
      setServerError(
        err instanceof Error ? err.message : 'Registration failed. Please try again.'
      );
    }
  };

  return (
    <>
      <AuthHeading title="Create account">
        Already registered?{' '}
        <Link to="/login" className={authLink}>
          Sign in
        </Link>
      </AuthHeading>

      {(serverError || error) && <AuthNotice kind="error">{serverError || error}</AuthNotice>}

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
          <AuthField
            label="First name"
            autoComplete="given-name"
            placeholder="Jane"
            icon={<UserIcon />}
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <AuthField
            label="Last name"
            autoComplete="family-name"
            placeholder="Doe"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>
        <AuthField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="jane.doe@example.com"
          icon={<Mail />}
          error={errors.email?.message}
          {...register('email')}
        />
        <AuthField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          icon={<Lock />}
          error={errors.password?.message}
          {...register('password')}
        />
        <AuthField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          icon={<Lock />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <div className="pt-2">
          <AuthSubmit loading={isLoading} loadingText="Creating account...">
            Create account
          </AuthSubmit>
        </div>
      </form>
    </>
  );
};
