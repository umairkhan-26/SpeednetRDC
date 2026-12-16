import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { H2, P, UL, V } from "@/components/legal/LegalPage";
import { AdSentence, ExtraAdCookies, ExtraAdSharing } from "./ad-partners";
import { SocialSignInCookies, SocialSignInData, SocialSignInRetention } from "./social-sign-in";
import { ReviewsData, ReviewsRetention } from "./reviews";
import { OffersRewardsData, OffersRewardsRetention, RewardsStorage } from "./offers-and-rewards";

export default function PrivacyKo() {
  return (
    <>
      <P>
        본 방침은 고객이 이 웹사이트를 이용해 eSIM 또는 SIM 카드를 구매할 때 {COMPANY.tradingName}에서 어떤 개인정보를, 왜 수집하고, 누구와 공유하며, 얼마나 보관하는지와 고객의 권리를 설명합니다. 당사는 eSIM 또는 SIM 카드를 판매하고 전달하는 데 필요한 최소한의 정보만 수집합니다.
      </P>

      <H2>1. 당사 안내</H2>
      <P>
        개인정보 처리 책임자는 <V>{COMPANY.legalNameKo}</V>입니다. 주소: <V>{COMPANY.addressKo}</V>(기업 번호: <V>{COMPANY.registrationNumber}</V>, VAT 번호:{" "}
        <V>{COMPANY.vatNumber}</V>). 개인정보 관련 질문이나 요청은 <V>{COMPANY.privacyEmail}</V>(으)로 이메일을 보내 주세요.
      </P>

      <H2>2. 수집하는 정보와 목적</H2>
      <UL>
        <li>
          <strong>주문 정보:</strong> 이름, 이메일 주소, 전화번호, 선택한 요금제와 여행지, 가격, 주문일. eSIM 또는 SIM 카드를 판매해 보내 드리고 법이 요구하는 기록을 보관하는 데 사용합니다. 법적 근거: 고객과의 계약 이행 및 당사의 법적 의무(회계·세무).
        </li>
        <li>
          <strong>청구 국가:</strong> 결제 대행사가 알려 주는 카드 청구 주소의 국가. 세금(VAT)과 부정 방지에 사용합니다. 청구 주소의 나머지는 보관하지 않습니다. SIM 카드 배송 주소는 ‘SIM 카드 배송’ 항목을 참고하세요. 법적 근거: 법적 의무 및 정당한 이익.
        </li>
        <li>
          <strong>SIM 카드 배송:</strong> SIM 카드를 주문하면 Stripe 결제 페이지에 입력한 수령인 이름과 우편 주소. 카드를 보내고, 어디로 가는지 보여 드리고, 필요한 경우 세관 신고에 사용합니다. 카드 번호, 발송일, 송장 번호(있는 경우), 배달일도 기록합니다. 법적 근거: 계약 이행 및 법적 의무(세관).
        </li>
        <li>
          <strong>결제:</strong> 결제는 Stripe의 안전한 페이지에서 이루어집니다. 카드 정보는 Stripe가 처리하며 당사는 카드 번호를 보거나 저장하지 않습니다. 당사는 결제 참조 번호와 성공 여부를 받습니다.
        </li>
        <li>
          <strong>eSIM·SIM 카드와 이용 현황:</strong> 주문에 배정된 SIM 식별자(ICCID 및 전화번호/MSISDN), 그리고 네트워크 파트너로부터 받는 SIM 상태, 개통 및 마지막 접속 시각, 마지막 접속 국가, 남은 데이터, 요금제 만료일. 서비스 제공, 문의 답변, 오남용 방지에 사용합니다. 법적 근거: 계약 이행 및 정당한 이익. 당사는 고객의 방문 기록이나 통신 내용을 볼 수 없습니다.
        </li>
        <li>
          <strong>로그인:</strong> 로그인 링크를 요청하면 이메일에 연결된 일회용 코드를 저장합니다. 법적 근거: 계약 이행.
        </li>
        <SocialSignInData locale="ko" />
        <ReviewsData locale="ko" />
        <OffersRewardsData locale="ko" />
        <li>
          <strong>보안:</strong> 로그인 링크와 비밀번호 추측을 막기 위해 IP 주소를 변환(해시)한 형태로 실패 횟수를 세며 24시간 후 삭제합니다. 주문 정보에 IP 주소를 함께 저장하지 않습니다. 법적 근거: 정당한 이익(계정과 서비스의 안전).
        </li>
        <li>
          <strong>고객이 보내는 메시지:</strong> 이메일이나 계정의 ‘문제 신고’로 지원을 요청하면 메시지 내용, 선택한 문제 유형, 관련 주문과 SIM, 당사의 답변을 지원 목적으로 처리합니다. 답변을 위해 네트워크 파트너의 SIM 상태(위 참조)도 확인합니다. 법적 근거: 계약 이행 및 정당한 이익.
        </li>
      </UL>
      <P>
        <AdSentence locale="ko" name="noSale">
          당사는 개인정보를 판매하지 않습니다. Meta 쿠키에 동의한 경우에만 광고 측정과 개선을 위해 제한된 정보를 Meta와 공유합니다(제3항 참조).
        </AdSentence>
      </P>

      <H2 id="cookies">3. 쿠키</H2>
      <P>
        <strong>웹사이트 작동에 필요한 쿠키</strong>(항상 사용):
      </P>
      <UL>
        <li>
          <strong>NEXT_LOCALE</strong>: 선택한 언어를 기억합니다.
        </li>
        <li>
          <strong>customer_session</strong>: 로그인 링크를 사용한 뒤 ‘내 eSIM’ 로그인 상태를 최대 30일간 유지합니다. 로그아웃하면 삭제됩니다.
        </li>
        <li>
          <AdSentence locale="ko" name="consentCookie">
            <strong>snrdc_consent</strong>: Meta 쿠키 동의 또는 거부 선택을 6개월간 기억합니다.
          </AdSentence>
        </li>
        <li>
          <strong>snrdc_cart</strong>: 장바구니의 요금제를 구매하거나 삭제할 때까지 브라우저에 기억합니다.
        </li>
        <SocialSignInCookies locale="ko" />
        <RewardsStorage locale="ko" />
      </UL>
      <P>
        <strong>Meta(Facebook) 광고 쿠키</strong>(동의한 경우에만): 첫 방문 때 동의 여부를 묻습니다. ‘동의’를 누르기 전에는 Meta의 어떤 것도 불러오지 않으며, ‘거부’를 누르면 Meta에 아무것도 보내지 않습니다. 동의하면 Meta Pixel이 <strong>_fbp</strong> 쿠키(Meta 광고를 통해 방문한 경우 <strong>_fbc</strong>도)를 최대 90일간 설정하며, 당사는 Meta에 다음을 알립니다.
      </P>
      <UL>
        <li>방문한 페이지, 살펴본 요금제, 요금제를 선택하고 결제를 시작한 시점.</li>
        <li>
          구매 시: 주문 금액, 통화와 요금제, 해시 처리한 이메일과 청구 국가, 위의 Meta 브라우저 식별자, 브라우저 종류. 구매 이벤트는 당사 서버(Meta Conversions API)와 고객의 브라우저에서 같은 참조 번호로 전송되어 Meta는 한 번만 집계합니다. 이름, 당사 서버에서의 IP 주소, 결제 정보는 보내지 않습니다.
        </li>
      </UL>
      <P>
        이는 광고 효과를 측정하고 관심이 있을 만한 사람에게 광고를 보여 주기 위한 것입니다. 법적 근거: 고객의 동의. 이 정보의 수집과 Meta 전달에 대해 당사는 Meta Platforms Ireland Ltd와 공동 책임자이며, 이후 Meta의 처리에는 Meta의 개인정보 처리방침(facebook.com/privacy/policy)이 적용됩니다.
      </P>
      <ExtraAdCookies locale="ko" />
      <P>
        선택은 모든 페이지 하단의 ‘쿠키 설정’에서 언제든 바꿀 수 있습니다. ‘거부’를 선택하면 Meta Pixel이 중지되고 그 쿠키가 브라우저에서 삭제됩니다. 이미 Meta에 전송된 정보는 Meta에 남습니다. Stripe는 부정 방지를 위해 결제 페이지에 자체 쿠키를 설정합니다.
      </P>

      <H2>4. 정보를 공유하는 곳</H2>
      <P>서비스 운영에 필요한 업체에만, 계약으로 정보 보호 의무를 부과해 공유합니다.</P>
      <UL>
        <li>Stripe(결제 처리 및 부정 방지)</li>
        <li>eSIM 또는 SIM 카드와 통신을 제공하는 모바일 네트워크 파트너</li>
        <li>SIM 카드를 주문한 경우: 우편·배송 업체, 세관 신고가 필요한 경우 세관 당국</li>
        <li>Resend(EU 내 서버에서 주문 및 로그인 이메일 발송)</li>
        <li>Hostinger(웹사이트 및 데이터베이스 호스팅)</li>
        <li>Meta Platforms Ireland Ltd(광고 측정), Meta 쿠키에 동의한 경우에만</li>
        <ExtraAdSharing locale="ko" />
        <li>법률이 요구하는 경우의 관계 기관</li>
      </UL>
      <P>일부 업체는 유럽 경제 지역 밖에서 정보를 처리할 수 있습니다. 이 경우 이전은 적정성 결정 또는 유럽연합 집행위원회의 표준 계약 조항으로 보호됩니다.</P>

      <H2>5. 보관 기간</H2>
      <UL>
        <li>
          주문, 결제, 청구서 기록: 회계법과 세법에 따라 <V>{POLICY.orderRecordYears}</V>년.
        </li>
        <li>SIM 상태 정보: 해당 주문과 같은 기간.</li>
        <li>
          SIM 카드 주문의 수령인 이름과 상세 주소: 배달 <V>{POLICY.shippingAddressMonths}</V>개월 후 기록에서 삭제합니다(배달일 기록이 없으면 발송일부터, 발송 전에 환불한 경우 주문일부터 계산). 배송 국가는 주문 기록에 남습니다.
        </li>
        <li>로그인 링크: 만료 하루 뒤 삭제합니다(링크 유효 시간은 15분).</li>
        <SocialSignInRetention locale="ko" />
        <ReviewsRetention locale="ko" />
        <OffersRewardsRetention locale="ko" />
        <li>보안 목적의 해시 처리된 IP 주소: 24시간.</li>
        <li>
          <AdSentence locale="ko" name="retention">
            쿠키 선택: 6개월(이후 다시 묻습니다). Meta 쿠키: 최대 90일 또는 거부할 때까지.
          </AdSentence>
        </li>
        <li>주문 시 Meta 쿠키에 동의한 경우: 구매 이벤트에 사용한 참조 번호와 브라우저 정보를 주문과 같은 기간.</li>
        <li>지원 메시지: 요청을 처리하는 데 필요한 기간과 그 후 최대 2년.</li>
      </UL>

      <H2>6. 고객의 권리</H2>
      <P>
        개인정보의 열람, 정정, 삭제를 요청하고, 당사의 이용을 제한하거나 반대하며, 이동 가능한 형식으로 받을 수 있습니다. 법률상 보관해야 하는 일부 정보(청구서 등)는 삭제를 요청해도 보관합니다. 요청은 <V>{COMPANY.privacyEmail}</V>(으)로 보내 주세요. 한 달 이내에 답변합니다. 개인정보 보호 당국에 민원을 제기할 수도 있습니다. 당사의 관할 기관: <V>{COMPANY.supervisoryAuthorityKo}</V>.
      </P>

      <H2>7. 보안</H2>
      <P>
        eSIM 설치 정보는 추측할 수 없는 링크의 전용 주문 페이지와 로그인한 계정에서만 표시됩니다. SIM 카드 주문의 경우 그 페이지에 배송 주소도 표시됩니다. 링크는 비밀번호처럼 관리하세요. 업무상 필요한 직원만 당사 시스템에 접근할 수 있으며 모든 직원 로그인은 기록됩니다.
      </P>

      <H2>8. 변경</H2>
      <P>
        본 방침을 변경하면 상단의 날짜를 갱신합니다. 중요한 변경은 웹사이트에 공지합니다. 아울러{" "}
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          이용약관
        </Link>
        과{" "}
        <Link href="/refunds" className="font-semibold text-orange hover:underline">
          환불 정책
        </Link>
        도 참고하세요.
      </P>
    </>
  );
}
