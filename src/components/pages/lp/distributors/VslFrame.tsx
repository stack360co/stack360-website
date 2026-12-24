import { DISTRIBUTOR_VIDEO } from '@/constants/component/lp-distributors-data';
import VslPlayer from './VslPlayer';

/**
 * The video at the top of the page: one file, with the real product demo inside it. Until someone
 * presses play it shows its title frame as a still cover.
 */
export default function VslFrame() {
  return <VslPlayer {...DISTRIBUTOR_VIDEO} />;
}
