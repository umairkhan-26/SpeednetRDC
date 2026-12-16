import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { H2, P, UL, V } from "@/components/legal/LegalPage";
import { AdSentence, ExtraAdCookies, ExtraAdSharing } from "./ad-partners";
import { SocialSignInCookies, SocialSignInData, SocialSignInRetention } from "./social-sign-in";
import { ReviewsData, ReviewsRetention } from "./reviews";
import { OffersRewardsData, OffersRewardsRetention, RewardsStorage } from "./offers-and-rewards";

export default function PrivacyJa() {
  return (
    <>
      <P>
        本ポリシーは、当サイトを利用してeSIMまたはSIMカードを購入する際に{COMPANY.tradingName}
        がどのような個人データを収集し、なぜ収集し、誰と共有し、どれだけの期間保管するか、そしてお客様の権利を説明します。当社は、eSIMまたはSIMカードの販売と提供に必要な最小限のデータのみを収集します。
      </P>

      <H2>1. 当社について</H2>
      <P>
        データ管理者は<V>{COMPANY.legalNameJa}</V>です。所在地：<V>{COMPANY.addressJa}</V>（企業番号：<V>{COMPANY.registrationNumber}</V>、VAT番号：
        <V>{COMPANY.vatNumber}</V>）。プライバシーに関する質問やご請求は<V>{COMPANY.privacyEmail}</V>までメールでご連絡ください。
      </P>

      <H2>2. 収集する情報と目的</H2>
      <UL>
        <li>
          <strong>ご注文：</strong>氏名、メールアドレス、電話番号、選択したプランと渡航先、価格、注文日。eSIMまたはSIMカードを販売して送付し、法律で求められる記録を保管するために使います。法的根拠：お客様との契約の履行、および当社の法的義務（会計・税務）。
        </li>
        <li>
          <strong>請求先の国：</strong>決済代行会社が通知する、カードの請求先住所の国。税務（VAT）と不正防止に使います。請求先住所のその他の部分は保管しません。SIMカードの配送先住所は「SIMカードの配送」をご覧ください。法的根拠：法的義務と正当な利益。
        </li>
        <li>
          <strong>SIMカードの配送：</strong>SIMカードを注文した場合、Stripeの決済ページに入力した受取人の氏名と住所。カードの郵送、配送先の表示、必要な場合の税関申告に使います。カード番号、発送日、追跡番号（ある場合）、配達日も記録します。法的根拠：契約の履行と法的義務（税関）。
        </li>
        <li>
          <strong>お支払い：</strong>お支払いはStripeの安全なページで行います。カード情報はStripeが処理し、当社がカード番号を見たり保存したりすることはありません。当社は決済の参照番号と成否を受け取ります。
        </li>
        <li>
          <strong>eSIM・SIMカードとその利用状況：</strong>注文に割り当てたSIMの識別子（ICCIDと電話番号／MSISDN）、およびネットワークパートナーから得るSIMの状態、有効化日時と最終接続日時、最後に接続した国、残りデータ量、プランの期限。サービスの提供、サポートへの回答、不正利用の防止に使います。法的根拠：契約の履行と正当な利益。閲覧内容や通信内容を当社が見ることはできません。
        </li>
        <li>
          <strong>ログイン：</strong>ログインリンクを依頼すると、メールアドレスに紐づく1回限りのコードを保存します。法的根拠：契約の履行。
        </li>
        <SocialSignInData locale="ja" />
        <ReviewsData locale="ja" />
        <OffersRewardsData locale="ja" />
        <li>
          <strong>セキュリティ：</strong>ログインリンクやパスワードの推測を防ぐため、IPアドレスを変換（ハッシュ化）した形で失敗回数を数え、24時間後に削除します。注文とともにIPアドレスを保存することはありません。法的根拠：正当な利益（アカウントとサービスの安全確保）。
        </li>
        <li>
          <strong>お客様からのメッセージ：</strong>メールやアカウントの「問題を報告」でサポートに連絡した場合、メッセージの内容、選択した問題の種類、関係する注文とSIM、当社の回答を、サポートのために処理します。回答のため、ネットワークパートナーでのSIMの状態（上記）も確認します。法的根拠：契約の履行と正当な利益。
        </li>
      </UL>
      <P>
        <AdSentence locale="ja" name="noSale">
          当社は個人データを販売しません。Meta Cookieに同意した場合に限り、広告の効果測定と改善のために限定された情報をMetaと共有します（第3条参照）。
        </AdSentence>
      </P>

      <H2 id="cookies">3. Cookie</H2>
      <P>
        <strong>サイトの動作に必要なCookie</strong>（常に有効）：
      </P>
      <UL>
        <li>
          <strong>NEXT_LOCALE</strong>：選択した言語を記憶します。
        </li>
        <li>
          <strong>customer_session</strong>：ログインリンク利用後、「マイeSIM」へのログイン状態を最長30日間保ちます。ログアウトすると削除されます。
        </li>
        <li>
          <AdSentence locale="ja" name="consentCookie">
            <strong>snrdc_consent</strong>：Meta Cookieに同意したか拒否したかを6か月間記憶します。
          </AdSentence>
        </li>
        <li>
          <strong>snrdc_cart</strong>：カート内のプランを、購入または削除するまでブラウザに記憶します。
        </li>
        <SocialSignInCookies locale="ja" />
        <RewardsStorage locale="ja" />
      </UL>
      <P>
        <strong>Meta（Facebook）の広告Cookie</strong>（同意した場合のみ）：初回訪問時に同意するかをお尋ねします。「同意する」を押すまでMetaのものは一切読み込まれず、「拒否する」を押した場合はMetaに何も送りません。同意すると、Meta Pixelが
        <strong>_fbp</strong> Cookie（Meta広告から訪問した場合は<strong>_fbc</strong>も）を最長90日間設定し、当社はMetaに次の情報を伝えます：
      </P>
      <UL>
        <li>訪問したページ、閲覧したプラン、プランを選んだ時と購入手続きを始めた時。</li>
        <li>
          購入時：注文金額、通貨とプラン、ハッシュ化したメールアドレスと請求先の国、上記のMetaのブラウザ識別子、ブラウザの種類。購入イベントは当社のサーバー（Meta Conversions API）とお客様のブラウザの両方から同じ参照番号で送られ、Metaは1件として数えます。氏名、当社サーバーからのIPアドレス、支払い情報を送ることはありません。
        </li>
      </UL>
      <P>
        これは広告の効果を測定し、関心を持ちそうな方に広告を表示するためです。法的根拠：お客様の同意。この情報の収集とMetaへの送信について、当社はMeta Platforms Ireland Ltdと共同管理者です。その後のMetaによる処理には、Meta自身のプライバシーポリシー（facebook.com/privacy/policy）が適用されます。
      </P>
      <ExtraAdCookies locale="ja" />
      <P>
        選択は各ページ下部の「Cookieの設定」でいつでも変更できます。「拒否する」を選ぶとMeta Pixelが停止し、そのCookieがブラウザから削除されます。すでにMetaに送られた情報はMetaに残ります。Stripeは不正防止のため、決済ページで独自のCookieを設定します。
      </P>

      <H2>4. データの共有先</H2>
      <P>サービスの運営に必要な事業者にのみ、契約でデータ保護を義務づけたうえで共有します：</P>
      <UL>
        <li>Stripe（決済処理と不正防止）</li>
        <li>eSIMまたはSIMカードと通信を提供するモバイルネットワークパートナー</li>
        <li>SIMカードを注文した場合：郵便・配送事業者、および税関申告が必要な場合は税関当局</li>
        <li>Resend（EU内のサーバーから注文メールとログインメールを送信）</li>
        <li>Hostinger（ウェブサイトとデータベースのホスティング）</li>
        <li>Meta Platforms Ireland Ltd（広告の効果測定）。Meta Cookieに同意した場合のみ</li>
        <ExtraAdSharing locale="ja" />
        <li>法律で求められる場合の公的機関</li>
      </UL>
      <P>一部の事業者は欧州経済領域外でデータを処理する場合があります。その場合の移転は、十分性認定または欧州委員会の標準契約条項によって保護されます。</P>

      <H2>5. 保管期間</H2>
      <UL>
        <li>
          注文、支払い、請求書の記録：会計法と税法に従い<V>{POLICY.orderRecordYears}</V>年間。
        </li>
        <li>SIMの状態情報：対応する注文と同じ期間。</li>
        <li>
          SIMカード注文の受取人の氏名と番地：配達から<V>{POLICY.shippingAddressMonths}</V>
          か月後に記録から削除します（配達日の記録がない場合は発送から、発送前に返金した場合は注文日から起算）。配送先の国は注文記録に残ります。
        </li>
        <li>ログインリンク：期限切れの翌日に削除します（リンクの有効時間は15分）。</li>
        <SocialSignInRetention locale="ja" />
        <ReviewsRetention locale="ja" />
        <OffersRewardsRetention locale="ja" />
        <li>セキュリティ目的のハッシュ化IPアドレス：24時間。</li>
        <li>
          <AdSentence locale="ja" name="retention">
            Cookieの選択：6か月（その後あらためてお尋ねします）。MetaのCookie：最長90日、または拒否するまで。
          </AdSentence>
        </li>
        <li>注文時にMeta Cookieに同意していた場合：購入イベントに使う参照番号とブラウザ情報を、注文と同じ期間。</li>
        <li>サポートのメッセージ：ご依頼の対応に必要な期間と、その後最長2年間。</li>
      </UL>

      <H2>6. お客様の権利</H2>
      <P>
        個人データの閲覧、訂正、削除を請求し、当社の利用を制限または異議を申し立て、持ち運び可能な形式で受け取ることができます。法律上保管が必要なデータ（請求書など）は、削除の請求があっても保管します。請求は<V>{COMPANY.privacyEmail}</V>
        までメールでお送りください。1か月以内に回答します。データ保護当局に苦情を申し立てることもできます。当社の所管は<V>{COMPANY.supervisoryAuthorityJa}</V>です。
      </P>

      <H2>7. セキュリティ</H2>
      <P>
        eSIMのインストール情報は、推測できないリンクを持つ専用の注文ページと、ログイン後のアカウントにのみ表示されます。SIMカードの注文では、そのページに配送先住所も表示されます。リンクはパスワードと同様に扱ってください。当社システムには業務上必要なスタッフのみがアクセスでき、スタッフのログインはすべて記録されます。
      </P>

      <H2>8. 変更</H2>
      <P>
        本ポリシーを変更する場合は、上部の日付を更新します。重要な変更は当サイトでお知らせします。あわせて
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          利用規約
        </Link>
        と
        <Link href="/refunds" className="font-semibold text-orange hover:underline">
          返金ポリシー
        </Link>
        もご覧ください。
      </P>
    </>
  );
}
