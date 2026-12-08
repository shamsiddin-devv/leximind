import { useInterfaceLanguage } from '../../../app/language';
import { learningPreferencesCopy } from './learningPreferencesCopy';
import { useInterfaceSyncIssue } from '../../../app/interfacePreferences';
import { LanguagePicker } from '../../../shared/components/LanguagePicker';
import { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { Link, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import type { PreferenceSave } from '../hooks/usePreferenceSave';
import { levels, type LearningPreferences, type Profile } from '../../../shared/types/api';
import { SettingsField } from './SettingsField';
import { PreferenceSection, PreferenceSwitch } from './PreferenceControls';

type ToggleKey = 'studyReminderEnabled' | 'feedbackAudioEnabled' | 'autoplayPronunciation';

function GoalControl({ id, label, description, value, unit, min, max, onChange }: {
  id: string; label: string; description: string; value: number; unit: string;
  min: number; max: number; onChange: (value: number) => void;
}) {
  const copy = learningPreferencesCopy[useInterfaceLanguage()];
  const [draft, setDraft] = useState<string>();
  function adjust(by: number) {
    onChange(Math.min(max, Math.max(min, value + by)));
  }

  return <SettingsField id={id} label={label} description={description}>
    <div className="learning-goal-stepper">
      <button type="button" aria-label={copy.decrease + ' · ' + label} disabled={value <= min}
        onClick={() => adjust(-1)}><Minus size={16} aria-hidden="true" /></button>
      <span className="learning-goal-value">
        <input id={id} type="number" min={min} max={max} step={1} required
          value={draft ?? value} aria-describedby={`${id}-description`} onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={(event) => {
            if (draft !== undefined && event.currentTarget.validity.valid) onChange(event.currentTarget.valueAsNumber);
            setDraft(undefined);
          }}
          onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
        <span aria-hidden="true">{unit}</span>
      </span>
      <button type="button" aria-label={copy.increase + ' · ' + label} disabled={value >= max}
        onClick={() => adjust(1)}><Plus size={16} aria-hidden="true" /></button>
    </div>
  </SettingsField>;
}

export function LearningPreferencesForm({ profile, preferences }: { profile: Profile; preferences: PreferenceSave }) {
  const copy = learningPreferencesCopy[useInterfaceLanguage()];
  const { save, pending, status } = preferences;
  const syncIssue = useInterfaceSyncIssue();
  const values = { ...profile, ...pending };
  const [reminderTime, setReminderTime] = useState<string>();

  function edit<K extends keyof LearningPreferences>(key: K, value: LearningPreferences[K]) {
    if (values[key] !== value) save({ [key]: value });
  }

  function toggle(key: ToggleKey, label: string, description: string) {
    const id = `learning-${key}`;
    return <SettingsField id={id} label={label} description={description}>
      <PreferenceSwitch id={id} descriptionId={`${id}-description`} checked={values[key]} onChange={(checked) => edit(key, checked)} />
    </SettingsField>;
  }

  return <div className="learning-preferences-form">
    <PreferenceSection id="learning-goals" title={copy.goals} description={copy.goalHint}>
      <GoalControl id="learning-words" label={copy.dailyWords} description={copy.wordHint}
        value={values.dailyNewWords} unit={copy.wordUnit} min={1} max={100}
        onChange={(value) => edit('dailyNewWords', value)} />
      <GoalControl id="learning-minutes" label={copy.time} description={copy.timeHint}
        value={values.dailyStudyMinutes} unit={copy.minute} min={5} max={180}
        onChange={(value) => edit('dailyStudyMinutes', value)} />
    </PreferenceSection>
    <PreferenceSection id="learning-course" title={copy.languageLevel}>
      <SettingsField id="learning-interface-language" label={copy.interface}>
        <LanguagePicker triggerId="learning-interface-language" />
      </SettingsField>
      <SettingsField id="learning-language" label={copy.course}>
        <input id="learning-language" className="learning-language" readOnly value={copy.english} />
      </SettingsField>
      <div className="settings-form-row learning-selector-row">
        <div className="settings-field-label">
          <span className="settings-row-label">{copy.level}</span>
          <small>{profile.level === 'C2' ? copy.highestLevel : copy.levelHint}</small>
        </div>
        <div className="learning-level-action">
          <strong className="learning-level-badge">{profile.level} CEFR</strong>
          {profile.level !== 'C2' && <Link className="button secondary" href={routes.cefrAssessment}>
            {copy.levelTest(levels[levels.indexOf(profile.level) + 1])} <ArrowRight size={16} aria-hidden="true" />
          </Link>}
        </div>
      </div>
      <div className="settings-form-row learning-selector-row">
        <span className="settings-row-label" id="learning-review-label">{copy.review}</span>
        <div className="learning-segments" role="radiogroup" aria-labelledby="learning-review-label">
          <label>
            <input type="radio" name="reviewMode" value="spaced" checked={values.reviewMode === 'spaced'} onChange={() => edit('reviewMode', 'spaced')} />
            <span>{copy.spaced}</span>
          </label>
          <label>
            <input type="radio" name="reviewMode" value="random" checked={values.reviewMode === 'random'} onChange={() => edit('reviewMode', 'random')} />
            <span>{copy.random}</span>
          </label>
        </div>
      </div>
    </PreferenceSection>
    <PreferenceSection id="learning-audio" title={copy.audio}>
      {toggle('studyReminderEnabled', copy.reminders, copy.remindersHint)}
      <SettingsField id="learning-reminder-time" label={copy.when} description={copy.whenHint}>
        <input id="learning-reminder-time" type="time" step={60} required value={reminderTime ?? values.studyReminderTime} disabled={!values.studyReminderEnabled}
          aria-describedby="learning-reminder-time-description" onChange={(event) => {
            const input = event.currentTarget;
            setReminderTime(input.validity.valid ? undefined : input.value);
            if (input.validity.valid) edit('studyReminderTime', input.value);
          }}
          onBlur={() => setReminderTime(undefined)} />
      </SettingsField>
      {toggle('feedbackAudioEnabled', copy.feedback, copy.feedbackHint)}
      {toggle('autoplayPronunciation', copy.pronunciation, copy.pronunciationHint)}
    </PreferenceSection>
    {syncIssue && <Notice error>{syncIssue.message} <button type="button" className="text-link" onClick={syncIssue.retry}>{copy.retry}</button></Notice>}
    {status?.error && <Notice error>{status.message}</Notice>}
    <p className="preference-status" role="status">{status?.error ? '' : status?.message}</p>
  </div>;
}
