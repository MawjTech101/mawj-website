import type { Both } from "@/lib/lang";
import type { Platform } from "@/lib/testers";

interface JoinContent {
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
        when: "Starts soon",
        hint: "Use the address of the Google account on your phone. The store needs it to let you in.",
        thanks: { before: "Thank you. We write to", after: "when the test is ready." },
      },
      iphone: {
        name: "iPhone",
        when: "After Android",
        hint: "The iPhone test comes after the one on Android, so this can take a while.",
        thanks: { before: "Thank you. Android comes first. We write to", after: "when the iPhone test is ready." },
      },
    },
    email: "Your email address",
    use: "We write to you when your test is ready. We use your address only for this.",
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
        when: "يبدأ قريبًا",
        hint: "استخدم عنوان حساب Google الموجود على هاتفك، فالمتجر يحتاجه ليسمح لك بالدخول.",
        thanks: { before: "شكرًا لك. نكتب إلى", after: "حين يصبح الاختبار جاهزًا." },
      },
      iphone: {
        name: "iPhone",
        when: "بعد أندرويد",
        hint: "يأتي اختبار iPhone بعد اختبار أندرويد، وقد يستغرق ذلك بعض الوقت.",
        thanks: { before: "شكرًا لك. يأتي أندرويد أولًا. نكتب إلى", after: "حين يصبح اختبار iPhone جاهزًا." },
      },
    },
    email: "بريدك الإلكتروني",
    use: "نكتب إليك حين يصبح اختبارك جاهزًا، ولا نستخدم عنوانك إلا لذلك.",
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
