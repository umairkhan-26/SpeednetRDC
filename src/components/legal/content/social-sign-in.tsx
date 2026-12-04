// The Privacy Policy's wording about "Continue with Google / Apple". It
// appears only for the buttons that are switched on
// (src/lib/customer/social/providers.ts). Plain statements of what the code
// does (src/lib/customer/social): keep the two in step.

import type { AppLocale } from "@/i18n/routing";
import { enabledProviders, isProviderEnabled, PROVIDER_NAMES } from "@/lib/customer/social/providers";

interface Texts {
  or: string;
  title: (providers: string) => string;
  data: (providers: string) => string;
  /** Shown while the Google button is on. */
  googleName: string;
  oauthCookie: string;
  linkCookie: string;
  retention: (providers: string) => string;
}

const TEXTS: Record<AppLocale, Texts> = {
  en: {
    or: "or",
    title: (p) => `Signing in with ${p}:`,
    data: (p) => `if you choose this, ${p} gives us your email address, whether it is verified and an identifier for your account, and learns that you are signing in to our site. We do not receive your password or your contacts. If you confirm which email your orders use, we store that connection (the account identifier and the email). Legal basis: performance of our contract. What ${p} does with this is covered by its own privacy policy.`,
    googleName: "Google also gives us your name and, with it, basic profile details such as your picture. We use only the name, to fill it in at checkout, and keep it in your sign-in cookie; we do not keep the rest.",
    oauthCookie: "protects a Google or Apple sign-in while it is in progress, for up to 10 minutes.",
    linkCookie: "remembers a Google or Apple sign-in that still needs your email confirmed, for up to 30 minutes.",
    retention: (p) => `The connection between your ${p} account and your email address: until you ask us to delete it.`,
  },
  fr: {
    or: "ou",
    title: (p) => `Connexion avec ${p} :`,
    data: (p) => `si vous choisissez cette option, ${p} nous communique votre adresse e-mail, indique si elle est vérifiée et un identifiant de votre compte, et apprend que vous vous connectez à notre site. Nous ne recevons ni votre mot de passe ni vos contacts. Si vous confirmez l'adresse e-mail utilisée pour vos commandes, nous enregistrons ce rattachement (l'identifiant du compte et l'adresse). Base légale : exécution de notre contrat. L'usage que ${p} en fait relève de sa propre politique de confidentialité.`,
    googleName: "Google nous communique aussi votre nom et, avec lui, des informations de profil de base comme votre photo. Nous n'utilisons que le nom, pour le préremplir au paiement, et le conservons dans votre cookie de connexion ; nous ne conservons pas le reste.",
    oauthCookie: "protège une connexion Google ou Apple en cours, pendant 10 minutes au maximum.",
    linkCookie: "mémorise une connexion Google ou Apple qui attend la confirmation de votre e-mail, pendant 30 minutes au maximum.",
    retention: (p) => `Le rattachement entre votre compte ${p} et votre adresse e-mail : jusqu'à ce que vous demandiez sa suppression.`,
  },
  es: {
    or: "o",
    title: (p) => `Inicio de sesión con ${p}:`,
    data: (p) => `si eliges esta opción, ${p} nos facilita tu correo electrónico, si está verificado y un identificador de tu cuenta, y sabe que estás iniciando sesión en nuestro sitio. No recibimos tu contraseña ni tus contactos. Si confirmas con qué correo haces tus pedidos, guardamos esa vinculación (el identificador de la cuenta y el correo). Base jurídica: ejecución de nuestro contrato. Lo que ${p} haga con ello se rige por su propia política de privacidad.`,
    googleName: "Google también nos facilita tu nombre y, con él, datos básicos del perfil como tu foto. Solo usamos el nombre, para rellenarlo en el pago, y lo guardamos en tu cookie de inicio de sesión; no conservamos el resto.",
    oauthCookie: "protege un inicio de sesión con Google o Apple mientras está en curso, durante un máximo de 10 minutos.",
    linkCookie: "recuerda un inicio de sesión con Google o Apple pendiente de confirmar tu correo, durante un máximo de 30 minutos.",
    retention: (p) => `La vinculación entre tu cuenta de ${p} y tu correo: hasta que pidas que la eliminemos.`,
  },
  pt: {
    or: "ou",
    title: (p) => `Início de sessão com ${p}:`,
    data: (p) => `se escolher esta opção, ${p} fornece-nos o seu endereço de e-mail, se está verificado e um identificador da sua conta, e fica a saber que está a iniciar sessão no nosso site. Não recebemos a sua palavra-passe nem os seus contactos. Se confirmar o e-mail que usa nas suas encomendas, guardamos essa associação (o identificador da conta e o e-mail). Base legal: execução do nosso contrato. O que ${p} fizer com esses dados está sujeito à sua própria política de privacidade.`,
    googleName: "A Google fornece-nos também o seu nome e, com ele, dados básicos do perfil, como a sua fotografia. Usamos apenas o nome, para o preencher no pagamento, e guardamo-lo no seu cookie de sessão; não conservamos o resto.",
    oauthCookie: "protege um início de sessão com a Google ou a Apple enquanto decorre, durante 10 minutos no máximo.",
    linkCookie: "memoriza um início de sessão com a Google ou a Apple que aguarda a confirmação do seu e-mail, durante 30 minutos no máximo.",
    retention: (p) => `A associação entre a sua conta ${p} e o seu e-mail: até nos pedir que a eliminemos.`,
  },
  nl: {
    or: "of",
    title: (p) => `Inloggen met ${p}:`,
    data: (p) => `als je hiervoor kiest, geeft ${p} ons je e-mailadres, of dat geverifieerd is en een kenmerk van je account, en verneemt dat je op onze site inlogt. We ontvangen niet je wachtwoord of je contacten. Als je bevestigt welk e-mailadres je bij je bestellingen gebruikt, bewaren we die koppeling (het accountkenmerk en het e-mailadres). Rechtsgrond: uitvoering van onze overeenkomst. Wat ${p} hiermee doet, valt onder het eigen privacybeleid van ${p}.`,
    googleName: "Google geeft ons ook je naam en daarbij basisgegevens van je profiel, zoals je foto. We gebruiken alleen de naam, om die bij het afrekenen in te vullen, en bewaren die in je aanmeldcookie; de rest bewaren we niet.",
    oauthCookie: "beschermt een lopende aanmelding met Google of Apple, maximaal 10 minuten.",
    linkCookie: "onthoudt een aanmelding met Google of Apple waarvoor je e-mailadres nog moet worden bevestigd, maximaal 30 minuten.",
    retention: (p) => `De koppeling tussen je ${p}-account en je e-mailadres: totdat je ons vraagt die te verwijderen.`,
  },
  de: {
    or: "oder",
    title: (p) => `Anmeldung mit ${p}:`,
    data: (p) => `Wenn Sie diese Möglichkeit wählen, übermittelt uns ${p} Ihre E-Mail-Adresse, ob sie bestätigt ist, und eine Kennung Ihres Kontos und erfährt, dass Sie sich auf unserer Website anmelden. Wir erhalten weder Ihr Passwort noch Ihre Kontakte. Wenn Sie bestätigen, welche E-Mail-Adresse Sie für Ihre Bestellungen verwenden, speichern wir diese Verknüpfung (Kontokennung und E-Mail-Adresse). Rechtsgrundlage: Erfüllung unseres Vertrags. Was ${p} mit diesen Daten macht, richtet sich nach der eigenen Datenschutzerklärung des Anbieters.`,
    googleName: "Google übermittelt uns außerdem Ihren Namen und damit grundlegende Profilangaben wie Ihr Foto. Wir verwenden nur den Namen, um ihn beim Bezahlen einzutragen, und speichern ihn in Ihrem Anmelde-Cookie; den Rest speichern wir nicht.",
    oauthCookie: "schützt eine laufende Anmeldung mit Google oder Apple, höchstens 10 Minuten lang.",
    linkCookie: "merkt sich eine Anmeldung mit Google oder Apple, bei der Ihre E-Mail-Adresse noch bestätigt werden muss, höchstens 30 Minuten lang.",
    retention: (p) => `Die Verknüpfung zwischen Ihrem ${p}-Konto und Ihrer E-Mail-Adresse: bis Sie uns bitten, sie zu löschen.`,
  },
  it: {
    or: "o",
    title: (p) => `Accesso con ${p}:`,
    data: (p) => `se scegli questa opzione, ${p} ci comunica il tuo indirizzo email, se è verificato e un identificativo del tuo account, e viene a sapere che stai accedendo al nostro sito. Non riceviamo la tua password né i tuoi contatti. Se confermi quale email usi per i tuoi ordini, conserviamo questo collegamento (l'identificativo dell'account e l'email). Base giuridica: esecuzione del contratto. L'uso che ${p} fa di questi dati è disciplinato dalla sua informativa sulla privacy.`,
    googleName: "Google ci comunica anche il tuo nome e, insieme, dati di base del profilo come la tua foto. Usiamo solo il nome, per inserirlo al pagamento, e lo conserviamo nel cookie di accesso; non conserviamo il resto.",
    oauthCookie: "protegge un accesso con Google o Apple mentre è in corso, per un massimo di 10 minuti.",
    linkCookie: "ricorda un accesso con Google o Apple in attesa della conferma della tua email, per un massimo di 30 minuti.",
    retention: (p) => `Il collegamento tra il tuo account ${p} e il tuo indirizzo email: finché non ci chiedi di eliminarlo.`,
  },
  ar: {
    or: "أو",
    title: (p) => `تسجيل الدخول باستخدام ${p}:`,
    data: (p) => `إذا اخترت ذلك، تزوّدنا ${p} بعنوان بريدك الإلكتروني وما إذا كان موثّقاً ومعرّف لحسابك، وتعلم أنك تسجّل الدخول إلى موقعنا. لا نستلم كلمة مرورك ولا جهات اتصالك. وإذا أكّدت البريد الذي تستخدمه في طلباتك، نحفظ هذا الربط (معرّف الحساب والبريد). الأساس القانوني: تنفيذ العقد معك. وما تفعله ${p} بذلك تحكمه سياسة خصوصيتها.`,
    googleName: "وتزوّدنا Google أيضاً باسمك ومعه بيانات أساسية من ملفك مثل صورتك. نستخدم الاسم فقط لتعبئته عند الدفع ونحفظه في ملف ارتباط تسجيل الدخول، ولا نحتفظ بالباقي.",
    oauthCookie: "يحمي عملية تسجيل دخول باستخدام Google أو Apple أثناء إجرائها، لمدة لا تتجاوز 10 دقائق.",
    linkCookie: "يتذكر تسجيل دخول باستخدام Google أو Apple ما زال بحاجة إلى تأكيد بريدك، لمدة لا تتجاوز 30 دقيقة.",
    retention: (p) => `الربط بين حسابك لدى ${p} وبريدك الإلكتروني: إلى أن تطلب منا حذفه.`,
  },
  zh: {
    or: "或",
    title: (p) => `通过 ${p} 登录：`,
    data: (p) => `如果您选择此方式，${p} 会向我们提供您的邮箱地址、该邮箱是否已验证以及您账户的标识符，并知晓您正在登录本站。我们不会收到您的密码或联系人。如果您确认订单使用的是哪个邮箱，我们会保存这一关联（账户标识符和邮箱）。法律依据：履行合同。${p} 对此的处理适用其自己的隐私政策。`,
    googleName: "Google 还会向我们提供您的姓名，以及头像等基本资料。我们只使用姓名在结账时代为填写，并保存在您的登录 Cookie 中；其余信息不保存。",
    oauthCookie: "在 Google 或 Apple 登录进行过程中提供保护，最长 10 分钟。",
    linkCookie: "记住仍需确认邮箱的 Google 或 Apple 登录，最长 30 分钟。",
    retention: (p) => `您的 ${p} 账户与邮箱地址之间的关联：保存至您要求我们删除。`,
  },
  ja: {
    or: "または",
    title: (p) => `${p}でログイン：`,
    data: (p) => `この方法を選ぶと、${p}からメールアドレス、そのアドレスが確認済みかどうか、アカウントの識別子が当社に提供され、${p}は当サイトにログインすることを知ります。パスワードや連絡先を受け取ることはありません。注文で使ったメールアドレスを確認した場合は、その紐づけ（アカウント識別子とメールアドレス）を保存します。法的根拠：契約の履行。${p}による処理には、同社のプライバシーポリシーが適用されます。`,
    googleName: "Googleからは氏名と、プロフィール画像などの基本プロフィールも提供されます。当社が使うのは氏名のみで、購入手続きの入力補助とログインCookieに保存します。それ以外は保存しません。",
    oauthCookie: "GoogleまたはAppleでのログイン中の保護に使います。最長10分間。",
    linkCookie: "メールの確認がまだ必要なGoogleまたはAppleのログインを、最長30分間記憶します。",
    retention: (p) => `${p}アカウントとメールアドレスの紐づけ：削除の請求があるまで。`,
  },
  ko: {
    or: "또는",
    title: (p) => `${p} 로그인:`,
    data: (p) => `이 방식을 선택하면 ${p}에서 이메일 주소, 해당 주소의 인증 여부, 계정 식별자를 당사에 제공하며, ${p}에서는 고객이 이 사이트에 로그인한다는 것을 알게 됩니다. 당사는 비밀번호나 연락처를 받지 않습니다. 주문에 사용한 이메일을 확인하면 그 연결 정보(계정 식별자와 이메일)를 저장합니다. 법적 근거: 계약 이행. ${p}의 처리에는 해당 업체의 개인정보 처리방침이 적용됩니다.`,
    googleName: "Google은 이름과 프로필 사진 등 기본 프로필도 제공합니다. 당사는 결제 단계의 자동 입력을 위해 이름만 사용하며 로그인 쿠키에 보관합니다. 나머지는 저장하지 않습니다.",
    oauthCookie: "Google 또는 Apple 로그인이 진행되는 동안 보호합니다. 최대 10분.",
    linkCookie: "이메일 확인이 아직 필요한 Google 또는 Apple 로그인을 최대 30분간 기억합니다.",
    retention: (p) => `${p} 계정과 이메일 주소의 연결: 삭제를 요청할 때까지.`,
  },
};

function enabled(locale: AppLocale): { texts: Texts; providers: string } | null {
  const names = enabledProviders().map((provider) => PROVIDER_NAMES[provider]);
  const texts = TEXTS[locale];
  return names.length ? { texts, providers: names.join(` ${texts.or} `) } : null;
}

/** Section 2, "What we collect". */
export function SocialSignInData({ locale }: { locale: AppLocale }) {
  const on = enabled(locale);
  return on ? (
    <li>
      <strong>{on.texts.title(on.providers)}</strong> {on.texts.data(on.providers)}
      {isProviderEnabled("google") && ` ${on.texts.googleName}`}
    </li>
  ) : null;
}

/** Section 3, the cookies the site needs. */
export function SocialSignInCookies({ locale }: { locale: AppLocale }) {
  const on = enabled(locale);
  return on ? (
    <>
      <li>
        <strong>snrdc_oauth</strong> — {on.texts.oauthCookie}
      </li>
      <li>
        <strong>snrdc_link</strong> — {on.texts.linkCookie}
      </li>
    </>
  ) : null;
}

/** Section 5, "How long we keep it". */
export function SocialSignInRetention({ locale }: { locale: AppLocale }) {
  const on = enabled(locale);
  return on ? <li>{on.texts.retention(on.providers)}</li> : null;
}
