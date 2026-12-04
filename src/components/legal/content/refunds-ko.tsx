import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { isPhysicalSimEnabled, pendingAnswer } from "@/lib/physical-sim";
import { H2, P, UL, V } from "@/components/legal/LegalPage";

export default function RefundsKo() {
  return (
    <>
      <P>
        모든 eSIM이 제대로 작동하기를 바랍니다. 작동하지 않으면 주문 번호(ORD-…)와 함께 <V>{COMPANY.supportEmail}</V>(으)로 연락해 주세요. 도와 드리거나 아래 기준에 따라 환불합니다. 본 정책은{" "}
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          이용약관
        </Link>
        의 일부이며 고객의 법정 권리에 영향을 주지 않습니다.
      </P>

      <H2>1. eSIM이 ‘개통됨’으로 간주되는 시점</H2>
      <P>
        eSIM은 지원 국가에서 모바일 네트워크에 처음 접속해 요금제가 시작된 날에 <strong>개통</strong>됩니다(사용 기간도 이때 시작됩니다). eSIM 구매, 이메일 수신, 휴대폰에서 스캔해 설치하는 것만으로는 <strong>개통되지 않습니다</strong>. 설치하지 않았거나 설치 후 한 번도 접속하지 않았다면 미개통으로 봅니다.
      </P>

      <H2>2. 전액 환불</H2>
      <P>다음의 경우 전액 환불을 받을 수 있습니다.</P>
      <UL>
        <li>
          eSIM이 <strong>한 번도 개통되지 않았고</strong>(설치하지 않았거나 설치 후 접속하지 않음) 만료되지 않은 경우: 만료 전 언제든 요청하면 전액 환불합니다. 또는
        </li>
        <li>
          eSIM이 개통되었으나 개통일로부터 <V>{POLICY.refundWindowDays}</V>일 이내에 요청했고, 당사나 네트워크 파트너 측 문제로 판매된 여행지에서 작동하지 않으며 합리적인 시간 안에 해결하지 못한 경우. 또는
        </li>
        <li>당사가 eSIM을 제공하지 못한 경우. 또는</li>
        <li>
          구매한 요금제가 필요한 국가를 지원하지 않고(예: 지역 요금제에 목적지가 없음), 요금제를 사용하지 않았으며, 개통 후 <V>{POLICY.coverageSwitchDays}</V>일 이내(미개통이면 언제든)에 알려 주신 경우: 전액 환불하거나, 원하시면 목적지를 지원하는 요금제로 교환해 드립니다(차액만 지불). 또는
        </li>
        <li>같은 주문에 두 번 청구된 경우.</li>
      </UL>

      <H2>3. 환불되지 않는 경우</H2>
      <UL>
        <li>
          eSIM이 개통된 지 <V>{POLICY.refundWindowDays}</V>일이 지났거나 요금제를 사용했고, eSIM이 설명대로 작동한 경우.
        </li>
        <li>데이터나 사용 기간을 모두 사용했거나 만료된 경우.</li>
        <li>
          기기가 eSIM을 지원하지 않거나 통신사 잠금이 걸린 경우: 구매 전에{" "}
          <Link href="/device-compatibility" className="font-semibold text-orange hover:underline">
            지원 목록
          </Link>
          을 확인하세요. eSIM이 한 번도 개통되지 않았다면 위의 전액 환불 규정은 계속 적용됩니다.
        </li>
        <li>설치 후 eSIM을 기기에서 삭제했거나 설정을 변경한 경우(예: 데이터 로밍 끄기).</li>
      </UL>
      <P>상황은 건별로 살펴봅니다. 여기에서 다루지 않은 문제가 생기면 연락해 주세요. 공정하게 처리하겠습니다.</P>

      <H2>4. 환불 방법</H2>
      <P>
        모든 요청은 영업시간 기준 24~48시간 이내에 검토하는 것을 목표로 합니다. 환불은 Stripe를 통해 결제에 사용한 카드나 결제 수단으로 돌려 드리며, 승인 후 보통 영업일 5~10일 안에 반영됩니다(은행에 따라 다름). 환불한 주문의 eSIM은 정지될 수 있습니다.
      </P>

      {isPhysicalSimEnabled() && (
        <>
          <H2>SIM 카드</H2>
          <P>{pendingAnswer("returns", "ko")}</P>
          <P>SIM 카드에 추가한 데이터 요금제에는 위의 요금제 규정이 적용됩니다.</P>
        </>
      )}

      <H2>5. 청약 철회권</H2>
      <P>
        EU와 영국의 소비자에게는 법정 청약 철회권이 있을 수 있습니다.{" "}
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          이용약관
        </Link>
        제7조를 참고하세요.
      </P>
    </>
  );
}
