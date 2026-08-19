import { useState } from 'react';
import { Link } from 'wouter';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { notifyTelegramAboutRegistration } from '../lib/telegram';
import { SupabaseSetupMessage } from './SupabaseSetupMessage';

function getErrorMessage(message: string) {
  if (message.includes('already registered')) return 'Этот email уже зарегистрирован.';
  if (message.includes('valid email')) return 'Проверь правильность email.';
  if (message.includes('Password should be')) return 'Пароль должен содержать минимум 6 символов.';
  return 'Не получилось создать аккаунт. Попробуй ещё раз.';
}

export function RegistrationForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSupabaseConfigured) return <SupabaseSetupMessage />;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');

    if (password !== passwordAgain) {
      setMessage('Пароли не совпадают.');
      return;
    }

    setIsSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setIsSubmitting(false);

    if (error) {
      setMessage(getErrorMessage(error.message));
      return;
    }

    const isNewUser = (data.user?.identities?.length ?? 0) > 0;
    if (isNewUser) await notifyTelegramAboutRegistration();

    setIsSuccess(true);
    setMessage(
      data.session
        ? 'Аккаунт создан. Можно начинать!'
        : 'Аккаунт создан! Проверь почту и подтверди email.',
    );
  }

  return (
    <section className="registration-card">
      <div className="registration-card__mark">NF</div>
      <p className="registration-card__eyebrow">ДОБРО ПОЖАЛОВАТЬ</p>
      <h1>Создай аккаунт</h1>
      <p className="registration-card__description">
        Зарегистрируйся, чтобы начать своё путешествие.
      </p>

      {!isSuccess && (
        <form className="registration-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Минимум 6 символов"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </label>
          <label>
            Повтори пароль
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Введи пароль ещё раз"
              value={passwordAgain}
              onChange={(event) => setPasswordAgain(event.target.value)}
              minLength={6}
              required
            />
          </label>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
          </button>
        </form>
      )}

      {message && (
        <p className={isSuccess ? 'registration-message is-success' : 'registration-message'}>
          {message}
        </p>
      )}
      <Link className="registration-card__back" href="/">
        {isSuccess ? 'Перейти на главную →' : '← Вернуться на главную'}
      </Link>
    </section>
  );
}
