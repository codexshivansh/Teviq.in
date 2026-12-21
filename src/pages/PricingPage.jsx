import Pricing from '../components/Pricing';
import FinalCTA from '../components/FinalCTA';
import { creditPricingPreview } from '../lib/billingTest';

function PricingPage() {
  return (
    <main>
      <Pricing page />
      {!creditPricingPreview() && <FinalCTA />}
    </main>
  );
}

export default PricingPage;
