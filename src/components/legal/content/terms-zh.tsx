import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/lib/legal";
import { H2, P, UL, V } from "@/components/legal/LegalPage";

const linkClass = "font-semibold text-orange hover:underline";

export default function TermsZh() {
  return (
    <>
      <P>
        当您在本网站购买 eSIM 流量套餐时，适用本条款。下单即表示您同意本条款。另请阅读我们的
        <Link href="/privacy" className={linkClass}>
          隐私政策
        </Link>
        和
        <Link href="/refunds" className={linkClass}>
          退款政策
        </Link>
        。
      </P>

      <H2>1. 关于我们</H2>
      <P>
        本网站由 <V>{COMPANY.legalNameZh}</V> 运营，注册地址为 <V>{COMPANY.addressZh}</V>，公司编号 <V>{COMPANY.registrationNumber}</V>，增值税号{" "}
        <V>{COMPANY.vatNumber}</V>。联系邮箱：<V>{COMPANY.supportEmail}</V>。
      </P>

      <H2>2. 您购买的内容</H2>
      <UL>
        <li>一项预付费、仅含数据流量的 eSIM 套餐，目的地、流量额度和有效期以您下单时显示的为准。除非套餐另有说明，它不含可用于通话或短信的电话号码。</li>
        <li>网络连接由我们的网络合作伙伴及其在各目的地的合作网络提供。网速和覆盖范围取决于当地网络，不作保证。</li>
        <li>
          <strong>适用地区：</strong>套餐仅在其套餐页面和您的订单页面所列国家和地区可用。“加勒比地区”或“欧洲”等套餐名称可能只覆盖其中部分地方，购买前请查看清单。在这些国家和地区以外，即使手机显示有信号，您的 eSIM
          也无法上网。如果您购买的套餐不覆盖您要去的地方，请在使用前告知我们：参见我们的
          <Link href="/refunds" className={linkClass}>
            退款政策
          </Link>
          。
        </li>
        <li>
          您需要一台支持 eSIM 且未被运营商锁定的设备。购买前请查看
          <Link href="/device-compatibility" className={linkClass}>
            设备兼容性列表
          </Link>
          。
        </li>
      </UL>

      <H2>3. 订单和付款</H2>
      <UL>
        <li>价格以欧元标示。套餐价格与结账时显示的“税费和手续费”一项共同构成您应付的总额；付款页面上的总额为最终金额，并在适用时包含增值税。您在结账时通过我们的支付服务商 Stripe 全额付款。</li>
        <li>您的付款得到确认时，合同即告成立。如果我们无法供货（例如定价错误或套餐已下架），我们可以取消订单并全额退款。</li>
        <li>您必须提供有效的电子邮箱：eSIM 将发送到该邮箱，您也通过它登录“我的 eSIM”。</li>
      </UL>

      <H2>4. 交付和安装</H2>
      <UL>
        <li>我们会通过电子邮件向您发送订单页面的专属链接，其中包含 eSIM 二维码和安装说明，通常在付款后几分钟内送达。</li>
        <li>
          如有任何问题，请在账户中使用“报告问题”（或发送邮件至 <V>{COMPANY.supportEmail}</V>）并附上订单号：我们的团队能看到是哪张 SIM 卡，并在同一对话中回复您。
        </li>
        <li>请勿外传该链接：任何持有链接的人都能安装您的 eSIM。eSIM 通常只能安装一次；如果您将其从设备中删除，可能无法重新安装。</li>
        <li>请在有网络连接时安装 eSIM，最好在出发前完成。安装以及设备设置（例如为 eSIM 线路开启数据漫游）由您自行负责。</li>
      </UL>

      <H2>5. 套餐有效期</H2>
      <UL>
        <li>除套餐说明另有规定外，套餐从您的设备首次在套餐覆盖国家连接网络时开始计算（而非购买或安装时）。</li>
        <li>有效期届满或流量用尽（以先发生者为准）时套餐结束。未使用的流量和有效期不予退款，也不结转。</li>
      </UL>

      <H2>6. 公平合法使用</H2>
      <P>
        您只能将本服务用于合法的个人用途。不得转售，不得用于自动连接其他设备或机器的装置（套餐允许的除外），也不得以损害网络或其他用户的方式使用。对违反这些规则使用的服务，我们可以暂停。
      </P>

      <H2>7. 撤销权</H2>
      <P>
        如果您是欧盟或英国的消费者，对远程合同通常享有 14 天的撤销权。eSIM 是我们在付款后立即交付的数字内容，因此在结账时我们请您同意立即交付，并确认知晓一旦 eSIM
        交付您即丧失该权利；我们会在订单邮件中予以确认。如果您在 eSIM 交付前改变主意，我们将全额退款。实际退款办法见我们的
        <Link href="/refunds" className={linkClass}>
          退款政策
        </Link>
        。本条款中的任何内容均不影响您的法定权利。
      </P>

      <H2>8. 我们的责任</H2>
      <P>
        如果服务未按说明运行且我们无法修复，我们将按照退款政策向您退款。对于无法预见的损失、商业损失，或由您的设备、设备设置或我们无法合理控制的事件（例如当地网络中断）造成的问题，我们不承担责任。本条款中的任何内容均不限制依法不得限制的责任，包括因过失造成人身伤亡或因欺诈而产生的责任。
      </P>

      <H2>9. 条款变更</H2>
      <P>我们可能更新本条款。适用于您订单的版本是您下单时本网站显示的版本。</P>

      <H2>10. 法律和争议</H2>
      <P>
        本条款受<V>{COMPANY.governingLawZh}</V>法律管辖。如果您是消费者，您还保有居住国强制性法律的保护，并可向该国法院提起诉讼。如有投诉，请先通过 <V>{COMPANY.supportEmail}</V> 联系我们，我们会尽力解决。消费者调解机构：
        <V>{COMPANY.mediationBodyZh}</V>。
      </P>

      <H2 id="legal-notice">11. 法律声明</H2>
      <UL>
        <li>
          <strong>公司：</strong>
          <V>{COMPANY.legalNameZh}</V>
        </li>
        <li>
          <strong>注册地址：</strong>
          <V>{COMPANY.addressZh}</V>
        </li>
        <li>
          <strong>公司编号（BCE/KBO）：</strong>
          <V>{COMPANY.registrationNumber}</V>
        </li>
        <li>
          <strong>增值税号：</strong>
          <V>{COMPANY.vatNumber}</V>
        </li>
        <li>
          <strong>电子邮箱：</strong>
          <V>{COMPANY.supportEmail}</V>
        </li>
      </UL>
    </>
  );
}
