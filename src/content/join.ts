import type { Both } from "@/lib/lang";
import type { Platform } from "@/lib/testers";

export interface JoinContent {
  /** The button, wherever it stands. */
  action: string;
  /** The headline of the panel that it opens. */
  title: string;
  page: { title: string; description: string; headline: string; text: string; noScript: string };
  phone: string;
  phones: Record<Platform, { name: string; when: string; hint: string; thanks: { before: string; after: string } }>;
  email: string;
  use: string;
  privacy: string;
  send: string;
  sending: string;
  problems: Record<"empty" | "invalid" | "busy" | "failed", string>;
  orWrite: string;
  done: string;
  close: string;
  back: string;
}

export const JOIN: Both<JoinContent> = {
  en: {
    action: "Join the test",
    title: "Test Plant AI",
    page: {
      title: "Join the test of Plant AI",
      description: "Try Plant AI before everyone else. Choose your phone, leave your email address, and we write to you.",
      headline: "Try it before everyone else",
      text: "Plant AI names a plant from a photo, plans its watering and reminds you. All you need is a phone and a plant.",
      noScript: "This form needs JavaScript. You can also write to us:",
    },
    phone: "Which phone do you have?",
    phones: {
      android: {
        name: "Android",
        when: "Open now",
        hint: "Use the address of the Google account on your phone. The store needs it to let you in.",
        thanks: { before: "Thank you. We add", after: "to the test and send you the link." },
      },
      iphone: {
        name: "iPhone",
        when: "Soon",
        hint: "The iPhone test is about to start. We write to you as soon as you can join.",
        thanks: { before: "Thank you. We write to", after: "when the iPhone test is open." },
      },
    },
    email: "Your email address",
    use: "We write to you about the test and use your address only for that.",
    privacy: "Privacy Policy",
    send: "Send",
    sending: "Sending",
    problems: {
      empty: "Write your email address first.",
      invalid: "Something is wrong with this address. Please look at it again.",
      busy: "Too many people are signing up right now. Please try again in an hour,",
      failed: "This did not reach us. What you wrote is still here: check your connection and send it again,",
    },
    orWrite: "or write to",
    done: "You are on the list",
    close: "Close",
    back: "Back to Plant AI",
  },
  ar: {
    action: "انضم إلى الاختبار",
    title: "جرّب Plant AI",
    page: {
      title: "انضم إلى اختبار Plant AI",
      description: "جرّب Plant AI قبل الجميع. اختر هاتفك واترك بريدك الإلكتروني، ونحن نكتب إليك.",
      headline: "جرّبه قبل الجميع",
      text: "يتعرف Plant AI على النبتة من صورة، ويضع خطة لسقيها ويذكّرك بها. كل ما تحتاجه هاتف ونبتة.",
      noScript: "يحتاج هذا النموذج إلى JavaScript. ويمكنك أيضًا أن تكتب إلينا:",
    },
    phone: "أي هاتف لديك؟",
    phones: {
      android: {
        name: "أندرويد",
        when: "متاح الآن",
        hint: "استخدم عنوان حساب Google الموجود على هاتفك، فالمتجر يحتاجه ليسمح لك بالدخول.",
        thanks: { before: "شكرًا لك. نضيف", after: "إلى الاختبار ونرسل إليك الرابط." },
      },
      iphone: {
        name: "iPhone",
        when: "قريبًا",
        hint: "يبدأ اختبار iPhone قريبًا. نكتب إليك حالما تستطيع الانضمام.",
        thanks: { before: "شكرًا لك. نكتب إلى", after: "حين يبدأ اختبار iPhone." },
      },
    },
    email: "بريدك الإلكتروني",
    use: "نكتب إليك بشأن الاختبار، ولا نستخدم عنوانك إلا لذلك.",
    privacy: "سياسة الخصوصية",
    send: "أرسل",
    sending: "جارٍ الإرسال",
    problems: {
      empty: "اكتب بريدك الإلكتروني أولًا.",
      invalid: "يبدو أن في هذا العنوان خطأ. راجعه من فضلك.",
      busy: "وصلتنا تسجيلات كثيرة الآن. حاول مرة أخرى بعد ساعة،",
      failed: "لم يصل إلينا التسجيل. ما كتبته ما زال هنا: تحقق من الاتصال وأرسله مرة أخرى،",
    },
    orWrite: "أو اكتب إلى",
    done: "أنت على القائمة",
    close: "إغلاق",
    back: "العودة إلى Plant AI",
  },
};
