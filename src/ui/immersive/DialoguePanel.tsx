import { personality, socialOptions, socialBlocked, SOCIAL_CHOICES, RELATIONSHIP_PROFILES } from '../../engine/social';
import { useGame } from '../ctx';
import { useState } from 'react';
import type { GameState } from '../../engine/types';
import { SceneArt } from './SceneArt';
import { HOUSEHOLD_PERSON_BY_ID } from '../../data/householdMembers';
import { FAMILY_BY_ID } from '../data';
import { Portrait } from '../adapters';
import { getDialogue, type DialogueTopicId } from './dialogue';
import './dialogue.css';

/** A conversational view for both household drawers and independent village NPCs. */
export function DialoguePanel({ id, gs, onClose, sceneId }: { id: string; gs: GameState; onClose?: () => void; sceneId?: string }) {
  // Keying the session guarantees a fresh conversation when navigating to a different character or month.
  return <DialogueSession key={id + ':' + gs.month} id={id} gs={gs} onClose={onClose} sceneId={sceneId} />;
}

function DialogueSession({ id, gs, onClose, sceneId }: { id: string; gs: GameState; onClose?: () => void; sceneId?: string }) {
  const { run, meetPerson } = useGame();
  const [serious, setSerious] = useState(false);
  const options = socialOptions(gs, id);
  const [outcome, setOutcome] = useState('');
  const [selected, setSelected] = useState<DialogueTopicId | null>(null);
  const [seen, setSeen] = useState<DialogueTopicId[]>([]);
  const scene = getDialogue(gs, id);
  if (!scene) return null;
  const topic = scene.topics.find(t => t.id === selected);
  return (
    <section className="vd-dialogue" aria-label={`与${scene.name}交谈`}>
      <header className="vd-head">
        <SceneArt id={sceneId ?? FAMILY_BY_ID[HOUSEHOLD_PERSON_BY_ID[id]?.familyId ?? id]?.zone ?? "village"} className="vd-scene" />
        <Portrait id={id} size={132} mood={scene.mood} />
        <div className="vd-identity">
          <small>柳溪村 · 面对面</small>
          <h3>{scene.name}</h3>
          <p>{scene.role}</p>
        </div>
        {onClose && <button type="button" className="vd-leave" onClick={onClose}>告别</button>}
      </header>

      <div className="vd-context">{scene.context}{gs.personContacts?.[id] && ` · 交谈过 ${gs.personContacts[id].months} 个月`}<p>性格 · {personality(id)[0]} ｜ 在意 · {personality(id)[1]}</p><p>与你的关系 {gs.flags['social:relation:'+id] ?? 0} / 20</p>{!!gs.flags['social:memory:'+id] && <p>上次交往 · {{listen:'认真听取意见',develop:'商议产业',refuse:'拒收红包',bribe:'收下红包',bond:'相约谈心',affair:'秘密关系',breakup:'结束关系',favor:'关联采购与回扣'}[SOCIAL_CHOICES[gs.flags['social:memory:'+id]-1]]}</p>}</div>
      <div className="vd-dialogue-body" aria-live="polite">
        {topic && <div className="vd-question"><b>{gs.chiefName}</b><p>{topic.label}</p></div>}
        <div className="vd-reply">
          <b>{scene.name}</b>
          <p>{topic?.text ?? scene.opening}</p>
        </div>
      </div>

      {options.length > 0 && <div className="talk-switch">
        <button aria-pressed={!serious} onClick={() => setSerious(false)}>闲聊 · 免费</button>
        <button aria-pressed={serious} onClick={() => setSerious(true)}>认真交谈 · 1 精力</button>
      </div>}
      <div className="vd-topics" hidden={serious} aria-label="选择话题">
        {scene.topics.map(t => (
          <button key={t.id} type="button" aria-pressed={selected === t.id} className={selected === t.id ? 'vd-active' : ''} onClick={() => {
            meetPerson(id);
            setSelected(t.id);
            setSeen(prev => prev.includes(t.id) ? prev : [...prev, t.id]);
          }}>
            {t.label}{seen.includes(t.id) && <small> · 已谈</small>}
          </button>
        ))}
      </div>
      <div className="vd-topics decisions" hidden={!serious || !options.length}>{RELATIONSHIP_PROFILES[id] && <p>交往边界 · {RELATIONSHIP_PROFILES[id].boundary} 秘密关系需关系达到 {RELATIONSHIP_PROFILES[id].threshold}。</p>}<p>认真交谈 · 消耗 1 精力，每人每月一次；选择会写入存档。</p>{options.map(o => {const why = gs.ending ? '任期已结束' : gs.energy < 1 ? '精力不足' : socialBlocked(gs,id,o.id); return <button key={o.id} disabled={!!why} title={why ?? ''} onClick={() => setOutcome(run({id:'social',personId:id,socialChoice:o.id}).text)}>{o.label}{why && <small> · {why}</small>}</button>;})}<p role="status">{outcome}</p></div>
      <footer className="vd-foot">
        <details><summary>了解人物故事</summary><p>{scene.introduction}</p></details>
        {selected && <button type="button" onClick={() => setSelected(null)}>回到开场</button>}
      </footer>
      <p className="vd-note" hidden={serious}>闲聊不消耗精力，每人每月记一次熟悉记录，不代替正式办理诉求。</p>
    </section>
  );
}
