import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { H2, P, UL, V } from "@/components/legal/LegalPage";
import { AdSentence, ExtraAdCookies, ExtraAdSharing } from "./ad-partners";
import { SocialSignInCookies, SocialSignInData, SocialSignInRetention } from "./social-sign-in";
import { ReviewsData, ReviewsRetention } from "./reviews";
import { OffersRewardsData, OffersRewardsRetention, RewardsStorage } from "./offers-and-rewards";

export default function PrivacyZh() {
  return (
    <>
      <P>
        本政策说明当您使用本网站并购买 eSIM 或 SIM 卡时，{COMPANY.tradingName}{" "}
        收集哪些个人数据、为何收集、与谁共享、保存多久，以及您享有的权利。我们只收集向您销售和交付 eSIM 或 SIM 卡所必需的最少数据。
      </P>

      <H2>1. 我们是谁</H2>
      <P>
        数据控制者为 <V>{COMPANY.legalNameZh}</V>，注册地址为 <V>{COMPANY.addressZh}</V>（公司编号 <V>{COMPANY.registrationNumber}</V>，增值税号{" "}
        <V>{COMPANY.vatNumber}</V>）。任何隐私问题或请求，请发送邮件至 <V>{COMPANY.privacyEmail}</V>。
      </P>

      <H2>2. 我们收集什么以及原因</H2>
      <UL>
        <li>
          <strong>您的订单：</strong>您的姓名、电子邮箱、电话号码、所选套餐和目的地、价格及下单日期，用于向您出售并发送 eSIM 或 SIM 卡，以及保存法律要求的记录。法律依据：履行与您的合同，以及我们的法定义务（会计和税务）。
        </li>
        <li>
          <strong>账单国家：</strong>支付服务商报告的您银行卡账单地址所在国家，用于税务（增值税）和防范欺诈。我们不保存账单地址的其余部分。SIM 卡的收货地址见“SIM
          卡配送”。法律依据：法定义务和正当利益。
        </li>
        <li>
          <strong>SIM 卡配送：</strong>如果您订购 SIM 卡，您在 Stripe
          付款页面填写的收件人姓名和邮政地址：用于将卡寄给您、向您显示寄往何处，以及在需要时填写报关单。我们还记录卡号、寄出日期、运单号（如有）和送达日期。法律依据：履行与您的合同，以及我们的法定义务（海关）。
        </li>
        <li>
          <strong>付款：</strong>您在 Stripe 的安全页面付款。银行卡信息由 Stripe 处理，我们不会看到或保存您的卡号。我们收到付款参考号以及付款是否成功。
        </li>
        <li>
          <strong>您的 eSIM 或 SIM 卡及其使用情况：</strong>分配给您订单的 SIM 标识（ICCID 和电话号码/MSISDN），以及来自网络合作伙伴的 SIM 状态、激活时间和最后连接时间、最后连接所在国家、剩余流量和套餐到期时间，用于提供服务、答复支持请求和防止滥用。法律依据：履行合同和正当利益。我们看不到您的浏览内容或通信内容。
        </li>
        <li>
          <strong>登录：</strong>当您申请登录链接时，我们会保存一个与您邮箱关联的一次性代码。法律依据：履行合同。
        </li>
        <SocialSignInData locale="zh" />
        <ReviewsData locale="zh" />
        <OffersRewardsData locale="zh" />
        <li>
          <strong>安全：</strong>为防止他人猜测登录链接和密码，我们使用您 IP 地址的加扰（哈希）形式统计失败次数，并在 24 小时后删除。我们不将您的 IP 地址与订单一起保存。法律依据：正当利益（保障账户和服务安全）。
        </li>
        <li>
          <strong>您发给我们的消息：</strong>如果您通过邮件或账户中的“报告问题”联系支持团队，我们会处理消息内容、您选择的问题类型、涉及的订单和 SIM 卡以及我们的回复，以便为您提供帮助。为了答复您，我们还会查看该 SIM
          卡在网络合作伙伴处的状态（见上）。法律依据：履行合同和正当利益。
        </li>
      </UL>
      <P>
        <AdSentence locale="zh" name="noSale">
          我们不出售您的个人数据。只有在您接受 Meta Cookie 时，我们才会与 Meta 共享有限信息，用于衡量和改进广告（见第 3 条）。
        </AdSentence>
      </P>

      <H2 id="cookies">3. Cookie</H2>
      <P>
        <strong>网站运行所必需的 Cookie</strong>（始终启用）：
      </P>
      <UL>
        <li>
          <strong>NEXT_LOCALE</strong>：记住您选择的语言。
        </li>
        <li>
          <strong>customer_session</strong>：在您使用登录链接后，让您在“我的 eSIM”中保持登录最长 30 天。退出登录时删除。
        </li>
        <li>
          <AdSentence locale="zh" name="consentCookie">
            <strong>snrdc_consent</strong>：记住您接受还是拒绝了 Meta Cookie，为期 6 个月。
          </AdSentence>
        </li>
        <li>
          <strong>snrdc_cart</strong>：在您的浏览器中记住购物车里的套餐，直到您购买或移除为止。
        </li>
        <SocialSignInCookies locale="zh" />
        <RewardsStorage locale="zh" />
      </UL>
      <P>
        <strong>Meta（Facebook）广告 Cookie</strong>（仅在您接受时）：您首次访问时，我们会询问您是否接受。在您点击“接受”之前，不会加载任何来自 Meta 的内容；如果您点击“拒绝”，不会向 Meta 发送任何信息。如果您接受，Meta
        Pixel 会设置 <strong>_fbp</strong> Cookie（如果您是从 Meta 广告进入，还会设置 <strong>_fbc</strong>），最长保存 90 天，并且我们会告知 Meta：
      </P>
      <UL>
        <li>您访问了哪些页面、查看了哪个套餐、何时选择套餐以及何时开始结账；</li>
        <li>
          当您购买时：订单金额、货币和套餐、经过加扰（哈希）处理的邮箱和账单国家、上述 Meta 浏览器标识以及您的浏览器类型。购买事件同时从我们的服务器（Meta Conversions API）和您的浏览器发送，使用相同的参考号，以便 Meta
          只计一次。我们绝不发送您的姓名、从服务器发送您的 IP 地址，或您的付款信息。
        </li>
      </UL>
      <P>
        我们借此衡量广告是否有效，并向可能感兴趣的人展示广告。法律依据：您的同意。对于收集这些信息并传递给 Meta，我们与 Meta Platforms Ireland Ltd 是共同控制者；Meta 之后如何处理，适用 Meta
        自己的隐私政策（facebook.com/privacy/policy）。
      </P>
      <ExtraAdCookies locale="zh" />
      <P>
        您可随时通过每个页面底部的“Cookie 设置”更改选择。选择“拒绝”会停止 Meta Pixel 并从您的浏览器删除其 Cookie；已经发送给 Meta 的信息仍保留在 Meta。Stripe 在其付款页面设置自己的 Cookie 以防范欺诈。
      </P>

      <H2>4. 我们与谁共享数据</H2>
      <P>仅与运营本服务所需的服务提供商共享，并通过合同要求他们保护数据：</P>
      <UL>
        <li>Stripe（支付处理和防范欺诈）；</li>
        <li>提供 eSIM 或 SIM 卡及网络连接的移动网络合作伙伴；</li>
        <li>如果您订购 SIM 卡：邮政和配送服务机构，以及在需要报关时的海关部门；</li>
        <li>Resend（从位于欧盟的服务器发送订单和登录邮件）；</li>
        <li>Hostinger（网站和数据库托管）；</li>
        <li>Meta Platforms Ireland Ltd（广告效果衡量），仅在您接受 Meta Cookie 时；</li>
        <ExtraAdSharing locale="zh" />
        <li>法律要求时的主管机关。</li>
      </UL>
      <P>部分服务提供商可能在欧洲经济区以外处理数据。在此情况下，数据传输受充分性认定或欧盟委员会标准合同条款的保护。</P>

      <H2>5. 保存期限</H2>
      <UL>
        <li>
          订单、付款和发票记录：按会计和税法要求保存 <V>{POLICY.orderRecordYears}</V> 年。
        </li>
        <li>SIM 状态信息：与其所属订单保存期限相同。</li>
        <li>
          SIM 卡订单的收件人姓名和街道地址：在送达 <V>{POLICY.shippingAddressMonths}</V>{" "}
          个月后从我们的记录中删除（如没有送达日期记录，则自寄出起计算；如订单在寄出前退款，则自下单日期起计算）。收货国家保留在订单记录中。
        </li>
        <li>登录链接：过期一天后删除（链接 15 分钟后过期）。</li>
        <SocialSignInRetention locale="zh" />
        <ReviewsRetention locale="zh" />
        <OffersRewardsRetention locale="zh" />
        <li>用于安全目的的哈希 IP 地址：24 小时。</li>
        <li>
          <AdSentence locale="zh" name="retention">
            您的 Cookie 选择：6 个月，之后我们会再次询问。Meta 的 Cookie：最长 90 天，或直到您拒绝。
          </AdSentence>
        </li>
        <li>如果您下单时接受了 Meta Cookie：用于购买事件的参考号和浏览器信息，保存期限与订单相同。</li>
        <li>支持消息：保存至处理完您的请求所需的时间，之后最长 2 年。</li>
      </UL>

      <H2>6. 您的权利</H2>
      <P>
        您可以要求访问、更正或删除您的个人数据，限制或反对我们的使用方式，以及以可携带的格式获取数据。依法必须保存的部分数据（例如发票），即使您要求删除，我们仍须保留。提出请求请发送邮件至{" "}
        <V>{COMPANY.privacyEmail}</V>；我们在一个月内答复。您也可以向数据保护机关投诉，我们的主管机关是<V>{COMPANY.supervisoryAuthorityZh}</V>。
      </P>

      <H2>7. 安全</H2>
      <P>
        您的 eSIM 安装信息仅显示在使用无法猜测的链接的专属订单页面上，以及您登录后的账户中。对于 SIM
        卡订单，该页面还显示您的收货地址。请像对待密码一样对待该链接。只有工作需要的员工才能访问我们的系统，每次员工登录都会记录。
      </P>

      <H2>8. 变更</H2>
      <P>
        如果我们修改本政策，会更新顶部的日期。重大变更将在本网站公告。另请参阅我们的
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          条款和条件
        </Link>
        和
        <Link href="/refunds" className="font-semibold text-orange hover:underline">
          退款政策
        </Link>
        。
      </P>
    </>
  );
}
