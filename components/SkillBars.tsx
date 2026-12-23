/** Measured on 584 job ads that were not used to write the list: npm run evaluate. */
const RESULTS = [
  ['Skills it recognises in an ad', 4, 51],
  ['Ads where it finds at least two skills', 9, 96],
] as const;

export default function SkillBars() {
  return (
    <dl className="bars">
      {RESULTS.map(([name, before, now]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd><span className="track"><i style={{ width: `${before}%` }} /></span><span>{before}% before</span></dd>
          <dd className="now"><span className="track"><i style={{ width: `${now}%` }} /></span><strong>{now}% now</strong></dd>
        </div>
      ))}
    </dl>
  );
}
