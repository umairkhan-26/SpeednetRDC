import { Link } from "@/i18n/navigation";
import { COMPANY, POLICY } from "@/lib/legal";
import { isPhysicalSimEnabled, pendingAnswer } from "@/lib/physical-sim";
import { H2, P, UL, V } from "@/components/legal/LegalPage";

export default function RefundsZh() {
  return (
    <>
      <P>
        我们希望每一张 eSIM 都能正常使用。如果不能，请通过 <V>{COMPANY.supportEmail}</V> 联系我们并附上订单号（ORD-…），我们会提供帮助，或按下述办法退款。本政策是我们
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          条款和条件
        </Link>
        的组成部分，不影响您的法定权利。
      </P>

      <H2>1. eSIM 何时算作“已激活”</H2>
      <P>
        eSIM 在首次于覆盖国家连接移动网络、套餐开始计算的当天即为<strong>已激活</strong>（套餐有效期也从此时开始）。购买 eSIM、收到邮件或在手机上扫码安装<strong>不会</strong>
        激活它。如果您从未安装 eSIM，或安装后从未连接过网络，则视为未激活。
      </P>

      <H2>2. 全额退款</H2>
      <P>在以下情形下您可获得全额退款：</P>
      <UL>
        <li>
          您的 eSIM <strong>从未激活</strong>（从未安装，或安装后从未连接）且尚未过期：在其过期前随时向我们提出，我们将全额退款；或
        </li>
        <li>
          您的 eSIM 已激活，您在激活之日起 <V>{POLICY.refundWindowDays}</V> 天内提出，且由于我们或网络合作伙伴方面的问题，它在所售目的地无法使用，而我们未能在合理时间内修复；或
        </li>
        <li>我们未能交付您的 eSIM；或</li>
        <li>
          您购买的套餐不覆盖您需要的国家（例如区域套餐未包含您的目的地），套餐尚未使用，且您在激活后 <V>{POLICY.coverageSwitchDays}</V>
          天内告知我们（如从未激活则随时可以）：我们将全额退款，或按您的意愿换成覆盖您目的地的套餐（您只需补差价）；或
        </li>
        <li>同一订单您被重复扣款。</li>
      </UL>

      <H2>3. 无法退款的情形</H2>
      <UL>
        <li>
          eSIM 激活已超过 <V>{POLICY.refundWindowDays}</V> 天，或套餐已被使用，且 eSIM 按说明正常工作。
        </li>
        <li>流量或有效期已用尽或到期。</li>
        <li>
          您的设备不支持 eSIM 或被运营商锁定：购买前请查看
          <Link href="/device-compatibility" className="font-semibold text-orange hover:underline">
            兼容性列表
          </Link>
          。如果 eSIM 从未激活，仍适用上述全额退款规定。
        </li>
        <li>eSIM 安装后从设备中被删除，或其设置被更改（例如数据漫游被关闭）。</li>
      </UL>
      <P>我们会逐案处理：如果出现了此处未涵盖的问题，请联系我们，我们会公平对待。</P>

      <H2>4. 退款方式</H2>
      <P>
        我们力争在 24 至 48 个工作小时内审核每项申请。退款通过 Stripe 原路退回您使用的银行卡或付款方式，通常在我们批准后 5–10 个工作日内到账，具体取决于您的银行。订单退款后，我们可能停用其 eSIM。
      </P>

      {isPhysicalSimEnabled() && (
        <>
          <H2>SIM 卡</H2>
          <P>{pendingAnswer("returns", "zh")}</P>
          <P>添加到 SIM 卡的流量套餐适用上述套餐规定。</P>
        </>
      )}

      <H2>5. 您的撤销权</H2>
      <P>
        欧盟和英国的消费者还可能享有法定撤销权，参见我们
        <Link href="/terms" className="font-semibold text-orange hover:underline">
          条款和条件
        </Link>
        第 7 条。
      </P>
    </>
  );
}
