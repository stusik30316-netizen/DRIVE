import { supabase } from './supabase';

export async function notifyTelegramAboutRegistration() {
  const { error } = await supabase.functions.invoke('telegram-registration');

  if (error) {
    console.error('Telegram registration notification failed:', error.message);
  }
}
