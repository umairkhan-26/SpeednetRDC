import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/lib/legal";
import { H2, P, UL, V } from "@/components/legal/LegalPage";

const linkClass = "font-semibold text-orange hover:underline";

export default function TermsKo() {
  return (
    <>
      <P>
        본 약관은 고객이 이 웹사이트에서 eSIM 데이터 요금제를 구매할 때 적용됩니다. 주문하면 본 약관에 동의한 것으로 봅니다. 아울러{" "}
        <Link href="/privacy" className={linkClass}>
          개인정보 처리방침
        </Link>
        과{" "}
        <Link href="/refunds" className={linkClass}>
          환불 정책
        </Link>
        도 읽어 주세요.
      </P>

      <H2>1. 사업자 안내</H2>
      <P>
        이 웹사이트는 <V>{COMPANY.legalNameKo}</V>에서 운영합니다. 주소: <V>{COMPANY.addressKo}</V>, 기업 번호: <V>{COMPANY.registrationNumber}</V>, VAT 번호:{" "}
        <V>{COMPANY.vatNumber}</V>. 연락처: <V>{COMPANY.supportEmail}</V>.
      </P>

      <H2>2. 구매하는 상품</H2>
      <UL>
        <li>선불 데이터 전용 eSIM 요금제이며, 여행지, 데이터 용량, 사용 기간은 주문 시 표시된 내용과 같습니다. 요금제에 별도 표시가 없는 한 통화나 문자에 쓰는 전화번호는 포함되지 않습니다.</li>
        <li>통신 서비스는 당사의 네트워크 파트너와 각 여행지의 제휴 네트워크가 제공합니다. 속도와 커버리지는 현지 네트워크에 따라 달라지며 보장되지 않습니다.</li>
        <li>
          <strong>사용 가능 지역:</strong> 요금제는 요금제 페이지와 주문 페이지에 표시된 국가와 지역에서만 작동합니다. ‘카리브해’나 ‘유럽’ 같은 요금제 이름은 그중 일부만 지원할 수 있으니 구매 전에 목록을 확인하세요. 이 국가와 지역 밖에서는 휴대폰에 신호가 보여도 eSIM으로 인터넷을 사용할 수 없습니다. 가려는 곳을 지원하지 않는 요금제를 구매했다면 사용하기 전에 알려 주세요.{" "}
          <Link href="/refunds" className={linkClass}>
            환불 정책
          </Link>
          을 참고하세요.
        </li>
        <li>
          eSIM을 지원하고 통신사 잠금이 해제된 기기가 필요합니다. 구매 전에{" "}
          <Link href="/device-compatibility" className={linkClass}>
            지원 기기 목록
          </Link>
          을 확인하세요.
        </li>
      </UL>

      <H2>3. 주문과 결제</H2>
      <UL>
        <li>가격은 유로로 표시됩니다. 요금제 가격과 결제 단계에 표시되는 ‘세금 및 수수료’ 항목을 합한 금액이 고객이 지불할 총액입니다. 결제 페이지의 총액이 최종 금액이며 해당하는 경우 VAT가 포함됩니다. 결제 시 결제 대행사 Stripe를 통해 전액을 지불합니다.</li>
        <li>결제가 확인되는 시점에 계약이 성립합니다. 가격 오류나 요금제 판매 중단 등으로 공급할 수 없는 경우 주문을 취소하고 전액 환불할 수 있습니다.</li>
        <li>유효한 이메일 주소를 입력해야 합니다. eSIM이 그 주소로 발송되며 ‘내 eSIM’ 로그인에도 사용됩니다.</li>
      </UL>

      <H2>4. 제공과 설치</H2>
      <UL>
        <li>eSIM QR 코드와 설치 안내가 담긴 전용 주문 페이지 링크를 이메일로 보내 드립니다. 보통 결제 후 몇 분 이내에 도착합니다.</li>
        <li>
          문제가 있으면 계정의 ‘문제 신고’를 이용하거나 주문 번호와 함께 <V>{COMPANY.supportEmail}</V>(으)로 이메일을 보내 주세요. 담당 팀이 어떤 SIM인지 확인하고 같은 대화에서 답변합니다.
        </li>
        <li>링크를 다른 사람에게 알리지 마세요. 링크를 가진 사람은 누구나 eSIM을 설치할 수 있습니다. eSIM은 보통 한 번만 설치할 수 있으며, 기기에서 삭제하면 다시 설치하지 못할 수 있습니다.</li>
        <li>인터넷에 연결된 상태에서, 가능하면 출발 전에 설치하세요. 설치와 기기 설정(eSIM 회선의 데이터 로밍 켜기 등)은 고객의 책임입니다.</li>
      </UL>

      <H2>5. 요금제 사용 기간</H2>
      <UL>
        <li>요금제에 별도 표시가 없는 한 사용 기간은 지원 국가에서 기기가 네트워크에 처음 접속할 때 시작됩니다(구매나 설치 시점이 아닙니다).</li>
        <li>사용 기간이 끝나거나 데이터를 모두 사용하면(둘 중 먼저 도래하는 때) 요금제가 종료됩니다. 남은 데이터와 일수는 환불하거나 이월하지 않습니다.</li>
      </UL>

      <H2>6. 공정하고 합법적인 이용</H2>
      <P>
        서비스는 합법적인 개인 용도로만 사용해야 합니다. 재판매하거나, 다른 기기나 장비를 자동으로 연결하는 용도로 사용하거나(요금제에서 허용하는 경우 제외), 네트워크나 다른 이용자에게 피해를 주는 방식으로 사용해서는 안 됩니다. 이를 위반한 사용은 정지할 수 있습니다.
      </P>

      <H2>7. 청약 철회권</H2>
      <P>
        EU 또는 영국의 소비자는 통상 원격 계약에 대해 14일의 청약 철회권이 있습니다. eSIM은 결제 직후 제공되는 디지털 콘텐츠이므로, 결제 단계에서 즉시 제공에 동의하고 eSIM이 제공되면 이 권리를 잃는다는 점을 확인해 주시도록 요청하며, 주문 이메일로도 이를 확인합니다. eSIM이 제공되기 전에 마음이 바뀌면 전액 환불합니다. 실제 환불 처리는{" "}
        <Link href="/refunds" className={linkClass}>
          환불 정책
        </Link>
        에 따릅니다. 본 약관의 어떤 내용도 고객의 법정 권리에 영향을 주지 않습니다.
      </P>

      <H2>8. 당사의 책임</H2>
      <P>
        서비스가 설명대로 작동하지 않고 당사가 해결하지 못하면 환불 정책에 따라 환불합니다. 예견할 수 없는 손해, 영업상 손실, 또는 고객의 기기나 설정, 당사가 합리적으로 통제할 수 없는 사건(현지 통신 장애 등)으로 생긴 문제에 대해서는 책임지지 않습니다. 본 약관의 어떤 내용도 과실로 인한 사망이나 신체 상해, 사기에 대한 책임 등 법률상 제한할 수 없는 책임을 제한하지 않습니다.
      </P>

      <H2>9. 약관의 변경</H2>
      <P>본 약관은 변경될 수 있습니다. 고객의 주문에는 주문 당시 웹사이트에 게시된 버전이 적용됩니다.</P>

      <H2>10. 준거법과 분쟁</H2>
      <P>
        본 약관에는 <V>{COMPANY.governingLawKo}</V> 법이 적용됩니다. 소비자인 경우 거주 국가의 강행 법규에 따른 보호도 계속 받으며 해당 국가의 법원에 소를 제기할 수 있습니다. 불만이 있으면 먼저 <V>{COMPANY.supportEmail}</V>(으)로 연락해 주세요. 해결을 위해 노력하겠습니다. 소비자 조정 기관: <V>{COMPANY.mediationBodyKo}</V>.
      </P>

      <H2 id="legal-notice">11. 사업자 정보</H2>
      <UL>
        <li>
          <strong>사업자: </strong>
          <V>{COMPANY.legalNameKo}</V>
        </li>
        <li>
          <strong>주소: </strong>
          <V>{COMPANY.addressKo}</V>
        </li>
        <li>
          <strong>기업 번호(BCE/KBO): </strong>
          <V>{COMPANY.registrationNumber}</V>
        </li>
        <li>
          <strong>VAT 번호: </strong>
          <V>{COMPANY.vatNumber}</V>
        </li>
        <li>
          <strong>이메일: </strong>
          <V>{COMPANY.supportEmail}</V>
        </li>
      </UL>
    </>
  );
}
