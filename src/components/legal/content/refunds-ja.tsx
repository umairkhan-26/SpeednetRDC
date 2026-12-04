import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { isPhysicalSimEnabled, pendingAnswer } from "@/lib/physical-sim";
import { H2, P, UL, V } from "@/components/legal/LegalPage";

export default function RefundsJa() {
  return (
    <>
      <P>
        すべてのeSIMが正しく使えることを目指しています。使えない場合は、注文番号（ORD-…）を添えて<V>{COMPANY.supportEmail}</V>までご連絡ください。サポートするか、以下に従って返金します。本ポリシーは
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          利用規約
        </Link>
        の一部であり、お客様の法定の権利に影響しません。
      </P>

      <H2>1. eSIMが「有効化済み」となる時点</H2>
      <P>
        eSIMは、対象国で初めてモバイルネットワークに接続し、プランが開始した日に<strong>有効化済み</strong>となります（有効期間もこの時点から始まります）。eSIMの購入、メールの受信、端末での読み取りとインストールだけでは<strong>有効化されません</strong>。インストールしていない場合や、インストール後に一度も接続していない場合は、未有効化とみなします。
      </P>

      <H2>2. 全額返金</H2>
      <P>次の場合は全額返金を受けられます：</P>
      <UL>
        <li>
          eSIMが<strong>一度も有効化されておらず</strong>（未インストール、またはインストール後に未接続）、期限切れでない場合：期限前であればいつでもお申し出いただければ全額返金します。または
        </li>
        <li>
          eSIMは有効化済みだが、有効化日から<V>{POLICY.refundWindowDays}</V>日以内にお申し出があり、当社またはネットワークパートナー側の問題で販売した渡航先で利用できず、合理的な期間内に解決できなかった場合。または
        </li>
        <li>eSIMを提供できなかった場合。または</li>
        <li>
          購入したプランが必要な国を対象としていない場合（例：地域プランに行き先が含まれていない）で、プランが未使用であり、有効化から<V>{POLICY.coverageSwitchDays}</V>
          日以内（未有効化の場合はいつでも）にお知らせいただいたとき：全額返金するか、ご希望に応じて行き先を対象とするプランに交換します（差額のみご負担いただきます）。または
        </li>
        <li>同じ注文で二重に請求された場合。</li>
      </UL>

      <H2>3. 返金できない場合</H2>
      <UL>
        <li>
          eSIMの有効化から<V>{POLICY.refundWindowDays}</V>日を超えた場合、またはプランが使用され、eSIMが説明どおりに機能した場合。
        </li>
        <li>データまたは有効期間を使い切った、あるいは期限が切れた場合。</li>
        <li>
          端末がeSIMに対応していない、またはSIMロックされている場合：購入前に
          <Link href="/device-compatibility" className="font-semibold text-orange hover:underline">
            対応端末一覧
          </Link>
          をご確認ください。eSIMが一度も有効化されていなければ、上記の全額返金は引き続き適用されます。
        </li>
        <li>インストール後にeSIMを端末から削除した、または設定を変更した場合（例：データローミングをオフにした）。</li>
      </UL>
      <P>状況は個別に確認します。ここに記載のない問題が起きた場合もご連絡ください。公正に対応します。</P>

      <H2>4. 返金の方法</H2>
      <P>
        各申請は24～48営業時間以内の確認を目指します。返金はStripeを通じて、お支払いに使ったカードまたは支払い方法に戻します。通常、承認後5～10営業日で反映されます（銀行により異なります）。返金した注文のeSIMは停止することがあります。
      </P>

      {isPhysicalSimEnabled() && (
        <>
          <H2>SIMカード</H2>
          <P>{pendingAnswer("returns", "ja")}</P>
          <P>SIMカードに追加したデータプランには、上記のプランのルールが適用されます。</P>
        </>
      )}

      <H2>5. 撤回権</H2>
      <P>
        EUおよび英国の消費者には法定の撤回権がある場合もあります。
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          利用規約
        </Link>
        の第7条をご覧ください。
      </P>
    </>
  );
}
