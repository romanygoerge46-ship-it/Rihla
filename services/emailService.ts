import emailjs from '@emailjs/browser';
import { loadEmailConfig } from './db';

// --- EMAIL SERVICE ---
// uses EmailJS for real email sending.
// Config is loaded from localStorage (set by Admin).

export const sendVerificationEmail = async (email: string, code: string, name: string): Promise<boolean> => {
  console.log(`[Email Service] Attempting to send to ${email}`);
  
  const config = loadEmailConfig();

  if (config && config.serviceId && config.templateId && config.publicKey) {
      // 1. Initialize EmailJS
      emailjs.init(config.publicKey);

      try {
          // 2. Prepare Template Params
          // IMPORTANT: Your EmailJS template should have variables: {{to_email}}, {{to_name}}, {{message}} or {{otp_code}}
          const templateParams = {
              to_email: email,
              to_name: name,
              message: code,     // Common variable name
              otp_code: code     // Alternative variable name
          };

          // 3. Send
          await emailjs.send(config.serviceId, config.templateId, templateParams);
          console.log('[Email Service] Sent successfully via EmailJS');
          alert(`تم إرسال رمز التحقق إلى ${email} ✅`);
          return true;
      } catch (error) {
          console.error('[Email Service] Failed via EmailJS', error);
          alert('فشل إرسال الإيميل الحقيقي. تأكد من إعدادات EmailJS في لوحة المطور.\nسيتم استخدام المحاكاة مؤقتاً.');
          // Fallthrough to simulation
      }
  } else {
      console.log('[Email Service] No config found. Using Simulation.');
      // Only warn if not Admin (Admin knows they haven't set it)
      if (email !== 'R') {
        alert('تنبيه: لم يتم ضبط إعدادات الإيميل (EmailJS) من قبل المطور.\nسيظهر الرمز هنا للمحاكاة.');
      }
  }

  // --- محاكاة (Fallback) ---
  // في حالة عدم وجود إعدادات أو فشل الإرسال، نستخدم التنبيه
  return new Promise((resolve) => {
    setTimeout(() => {
      // إظهار الكود للمستخدم كأنه وصل في رسالة
      alert(`رسالة من تطبيق رحلة 📩:\n\nمرحباً ${name}،\nكود التحقق الخاص بك هو: ${code}`);
      resolve(true);
    }, 500);
  });
};