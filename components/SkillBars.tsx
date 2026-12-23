/** The first two: 584 job ads that were not used to write the list, npm run evaluate. The last: 1,174 skills marked by people, npm run evaluate:tagger. */
const RESULTS = [
  ['Ads where it finds at least two skills', 'before', 9, 96],
  ['Skills it recognises in those ads', 'before', 4, 51],
  ['Skills that people marked in other ads', 'with the list alone', 34, 50],
] as const;

export default function SkillBars() {
  return (
    <dl className="bars">
      {RESULTS.map(([name, what, before, now]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd><span className="track"><i style={{ width: `${before}%` }} /></span><span>{before}% {what}</span></dd>
          <dd className="now"><span className="track"><i style={{ width: `${now}%` }} /></span><strong>{now}% now</strong></dd>
        </div>
      ))}
    </dl>
  );
}
