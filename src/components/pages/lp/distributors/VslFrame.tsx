import { DISTRIBUTOR_DEMO, DISTRIBUTOR_VIDEO } from '@/constants/component/lp-distributors-data';
import DemoCover from './DemoCover';
import VslPlayer from './VslPlayer';

/**
 * The 90-second video. Until someone presses play, its cover is the 30-second product demo looping
 * without sound (it replaced a drawn cover on 24 Dec 2026), so a visitor sees the product working on
 * the first screen.
 */
export default function VslFrame() {
  return (
    <VslPlayer
      {...DISTRIBUTOR_VIDEO}
      cover={
        <DemoCover
          title={DISTRIBUTOR_DEMO.title}
          src={DISTRIBUTOR_DEMO.src}
          squareSrc={DISTRIBUTOR_DEMO.squareSrc}
          poster={DISTRIBUTOR_DEMO.poster}
          squarePoster={DISTRIBUTOR_DEMO.squarePoster}
          loopEnd={DISTRIBUTOR_DEMO.loopEnd}
          label={DISTRIBUTOR_DEMO.label}
        />
      }
    />
  );
}
