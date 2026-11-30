import { ArrowUpRight, Check, Eye, RotateCcw } from 'lucide-react';
import { Link, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import type { Profile, Statistics, User } from '../../../shared/types/api';
import { defaultProfileAppearance, profileBanners, type ProfileAppearance } from '../data/profileAppearance';
import type { ProfileAppearanceState } from '../hooks/useAccountUiPreferences';
import { PreferenceSection, PreferenceSwitch } from './PreferenceControls';
import type { PreferenceSave } from '../hooks/usePreferenceSave';
import { ProfilePage } from '../pages/ProfilePage';
import { ProfileBannerEditor } from './ProfileBannerEditor';
import { ProfileBannerPreviews } from './ProfileBannerPreviews';
import { SettingsField } from './SettingsField';
import './UICustomization.css';

const layouts = [
  { value: 'horizontal', label: 'Gorizontal', description: 'Banner tepada, ma’lumotlar ostida' },
  { value: 'vertical', label: 'Vertikal', description: 'Banner va profil chapda, kontent o‘ngda' },
] as const;
const heights = [{ value: 'low', label: 'Past' }, { value: 'medium', label: 'O‘rta' }, { value: 'high', label: 'Baland' }] as const;
const contentOptions = [
  { id: 'bio', label: 'Bio' }, { id: 'email', label: 'Email manzili' },
] as const;
const verticalContentOptions = [
  { id: 'verticalStatistics', label: 'Statistikani ko‘rsatish' },
  { id: 'verticalActivity', label: 'Faollikni ko‘rsatish' },
] as const;

type CustomizationProps = {
  appearance: ProfileAppearanceState; user: User; profile?: Profile; statistics?: Statistics;
  token: string; streak?: number; gamesPlayed?: number;
  preferences: PreferenceSave; onUserChange: (user: User) => void;
};

export function UICustomization({ appearance, user, profile, statistics, token, streak, gamesPlayed, preferences, onUserChange }: CustomizationProps) {
  const { saved, save, saveBanner, ready, saving, error, retry } = appearance;

  function edit(changes: Partial<ProfileAppearance>) {
    if (!ready) return false;
    void save(changes).catch(() => { /* The settings hook displays save failures. */ });
    return true;
  }

  return <div className="learning-preferences-form customization">
    <PreferenceSection id="customization-layout" title="Profil joylashuvi"
      description="Profil sahifangiz qanday tartibda ko‘rinishini tanlang.">
      <div className="customization-layout-options" role="radiogroup" aria-labelledby="customization-layout">
        {layouts.map(({ value, label, description }) => <label className="appearance-choice" key={value}>
          <input type="radio" name="profile-layout" value={value} checked={saved.layout === value} disabled={!ready} onChange={() => edit({ layout: value })} />
          <span className="appearance-option customization-layout-choice">
            <span className="customization-thumbnail" data-layout={value} aria-hidden="true">
              <span className="customization-mini-cover"><i /><i /><i /></span>
              <span className="customization-mini-content"><i /><i /><i /><i /><i /></span>
            </span>
            <strong>{label}</strong>
            <small>{description}</small>
            <Check className="customization-layout-check" size={17} aria-hidden="true" />
          </span>
        </label>)}
      </div>
    </PreferenceSection>

    <PreferenceSection id="customization-vertical-content" title="Vertikal profil bo‘limlari"
      description="Vertikal maketda va telefonda qaysi bo‘limlar ko‘rinishini tanlang.">
      {verticalContentOptions.map(({ id, label }) => <SettingsField key={id} id={'customization-' + id} label={label}>
        <PreferenceSwitch id={'customization-' + id} checked={!!saved.content[id]} disabled={!ready}
          onChange={(checked) => { void save({ content: { [id]: checked } }).catch(() => { /* Shown below. */ }); }} />
      </SettingsField>)}
    </PreferenceSection>

    <PreferenceSection id="customization-banner" title="Banner sozlamalari" description="Rasm, joylashuv va matn o‘qilishini sozlang.">
      <div className="customization-gallery" aria-label="Tayyor bannerlar">
        {profileBanners.map(({ image, name }) => <button type="button" key={image} className="customization-banner-choice"
          aria-label={name} title={name} aria-pressed={saved.banner === image} disabled={!ready} onClick={() => edit({ banner: image })}>
          <ProfileBannerPreviews image={image} position={saved.position} />
          <strong>{name}</strong>
          {saved.banner === image && <Check size={16} aria-hidden="true" />}
        </button>)}
        <ProfileBannerEditor banner={saved.banner} position={saved.position} onSave={saveBanner} disabled={!ready} triggerLabel="Rasm yuklash"
          triggerClassName="button secondary customization-banner-upload" />
      </div>
      <SettingsField id="customization-position" label="Banner joylashuvi">
        <select id="customization-position" value={saved.position} disabled={!ready} onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === 'left' || value === 'center' || value === 'right') edit({ position: value });
        }}>
          <option value="left">Chap</option><option value="center">Markaz</option><option value="right">O‘ng</option>
        </select>
      </SettingsField>
      <div className="settings-form-row learning-selector-row">
        <span className="settings-row-label" id="customization-height">Banner balandligi</span>
        <div className="learning-segments" role="radiogroup" aria-labelledby="customization-height">
          {heights.map(({ value, label }) => <label key={value}>
            <input type="radio" name="profile-banner-height" checked={saved.height === value} disabled={!ready} onChange={() => edit({ height: value })} />
            <span>{label}</span>
          </label>)}
        </div>
      </div>
      <SettingsField id="customization-overlay" label="Qorong‘i qatlam" description="Banner ustidagi matn o‘qilishi uchun.">
        <div className="customization-range">
          <input id="customization-overlay" type="range" min={0} max={75} step={1} value={saved.overlay} disabled={!ready}
            aria-valuetext={saved.overlay + '%'} aria-describedby="customization-overlay-description"
            onChange={(event) => edit({ overlay: event.currentTarget.valueAsNumber })} />
          <output htmlFor="customization-overlay">{saved.overlay}%</output>
        </div>
      </SettingsField>
    </PreferenceSection>

    <PreferenceSection id="customization-content" title="Kontent" description="Profil bannerida qaysi ma’lumotlar ko‘rinishini tanlang.">
      {contentOptions.map(({ id, label }) => <SettingsField key={id} id={'customization-' + id} label={label}>
        <PreferenceSwitch id={'customization-' + id} checked={saved.content[id]} disabled={!ready}
          onChange={(checked) => { void save({ content: { [id]: checked } }).catch(() => { /* Shown below. */ }); }} />
      </SettingsField>)}
    </PreferenceSection>

    <section className="customization-preview" aria-labelledby="customization-preview">
      <header><h2 id="customization-preview">Jonli ko‘rinish</h2>
        {error
          ? <Notice error>{error} <button type="button" className="text-link" disabled={saving} onClick={retry}>Qayta urinish</button></Notice>
          : <span role="status">{!ready ? 'Sozlamalar yuklanmoqda…' : saving ? 'Saqlanmoqda…' : 'O‘zgarishlar avtomatik saqlanadi'}</span>}
      </header>
      <div className="customization-preview-frame">
        <div className="customization-preview-bar" aria-hidden="true"><span /><span>/profile</span><Eye size={16} /></div>
        <div className="customization-preview-body" tabIndex={0} role="region" aria-label="Profilning jonli ko‘rinishi">
          <ProfilePage user={user} profile={profile} statistics={statistics} streak={streak} gamesPlayed={gamesPlayed}
            token={token} appearance={appearance} onUserChange={onUserChange} preferences={preferences} preview />
        </div>
      </div>
      <button type="button" className="button quiet" disabled={!ready} onClick={() => edit(defaultProfileAppearance)}><RotateCcw size={16} /> Standartga qaytarish</button>
      <Link href={routes.profile} className="text-link">Profil sahifasini ochish <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </section>
  </div>;
}
