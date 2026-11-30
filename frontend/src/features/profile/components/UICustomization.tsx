import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, Camera, Check, Eye, ImagePlus, LayoutGrid, List, RotateCcw, Settings2, Share2, TriangleAlert } from 'lucide-react';
import { Link, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import { UserAvatar } from '../../../shared/components/UserAvatar';
import type { Plan, Profile, Statistics, User } from '../../../shared/types/api';
import { defaultProfileAppearance, profileBanners, profileMetrics, type ProfileAppearance, type ProfileMetric } from '../data/profileAppearance';
import type { ProfileAppearanceState } from '../hooks/useAccountUiPreferences';
import { PreferenceSection, PreferenceSwitch } from './PreferenceControls';
import { ProfileActivitySummary } from './ProfileActivitySummary';
import { ProfileBannerEditor } from './ProfileBannerEditor';
import { ProfileBannerPreviews } from './ProfileBannerPreviews';
import { ProfileCover, ProfileInsights } from './ProfilePresentation';
import { SettingsField } from './SettingsField';
import './UICustomization.css';

const layouts = [
  { value: 'horizontal', label: 'Gorizontal', description: 'Banner tepada, ma’lumotlar ostida' },
  { value: 'vertical', label: 'Vertikal', description: 'Banner va profil chapda, kontent o‘ngda' },
] as const;
const heights = [{ value: 'low', label: 'Past' }, { value: 'medium', label: 'O‘rta' }, { value: 'high', label: 'Baland' }] as const;
const contentOptions = [
  { id: 'bio', label: 'Bio' }, { id: 'email', label: 'Email manzili' }, { id: 'charts', label: 'Grafiklar' }, { id: 'achievements', label: 'Yutuqlar' },
] as const;
const verticalContentOptions = [
  { id: 'verticalStatistics', label: 'Statistikani ko‘rsatish' },
  { id: 'verticalActivity', label: 'Faollikni ko‘rsatish' },
] as const;

type CustomizationProps = {
  appearance: ProfileAppearanceState; user: User; profile?: Profile; statistics?: Statistics; forecast?: Plan['forecast'];
  token: string; streak?: number; gamesPlayed?: number;
};

export function UICustomization({ appearance: { saved, save, saveBanner, ready, saving, error, retry }, user, profile, statistics, forecast, token, streak, gamesPlayed }: CustomizationProps) {
  const [announcement, setAnnouncement] = useState('');
  const sortList = useRef<HTMLOListElement>(null);
  const vertical = saved.layout === 'vertical';

  function edit(changes: Partial<ProfileAppearance>) {
    if (!ready) return false;
    void save(changes).catch(() => { /* The settings hook displays save failures. */ });
    return true;
  }

  function moveMetric(index: number, step: number) {
    const metrics = [...saved.metrics];
    const target = index + step;
    const item = metrics[index];
    [metrics[index], metrics[target]] = [metrics[target], item];
    if (!edit({ metrics })) return;
    const name = profileMetrics.find(({ id }) => id === item.id)?.label;
    setAnnouncement(name + ' ' + (target + 1) + '-o‘ringa ko‘chirildi.');
    requestAnimationFrame(() => {
      const row = sortList.current?.querySelector(`[data-metric="${item.id}"]`);
      const sameDirection = row?.querySelector<HTMLButtonElement>(`[data-step="${step}"]:enabled`);
      const otherDirection = row?.querySelector<HTMLButtonElement>('button:enabled');
      (sameDirection ?? otherDirection)?.focus();
    });
  }

  function setMetricVisibility(id: ProfileMetric, visible: boolean) {
    edit({ metrics: saved.metrics.map((metric) => metric.id === id ? { ...metric, visible } : metric) });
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

    <PreferenceSection id="customization-content" title="Kontent" description="Jonli ko‘rinishda qaysi bloklar va statistikalar chiqishini tanlang.">
      {contentOptions.map(({ id, label }) => <SettingsField key={id} id={'customization-' + id} label={label}>
        <PreferenceSwitch id={'customization-' + id} checked={saved.content[id]} disabled={!ready}
          onChange={(checked) => { void save({ content: { [id]: checked } }).catch(() => { /* Shown below. */ }); }} />
      </SettingsField>)}
      <div className="settings-form-row learning-selector-row">
        <span className="settings-row-label" id="customization-stats-style">Statistika kartalari uslubi</span>
        <div className="learning-segments" role="radiogroup" aria-labelledby="customization-stats-style">
          <label><input name="profile-stats-style" type="radio" checked={saved.statsStyle === 'grid'} disabled={!ready} onChange={() => edit({ statsStyle: 'grid' })} />
            <span><LayoutGrid size={14} aria-hidden="true" /> To‘r</span></label>
          <label><input name="profile-stats-style" type="radio" checked={saved.statsStyle === 'list'} disabled={!ready} onChange={() => edit({ statsStyle: 'list' })} />
            <span><List size={15} aria-hidden="true" /> Ro‘yxat</span></label>
        </div>
      </div>
      <div className="customization-stat-order">
        <h3>Statistika tartibi</h3>
        <ol ref={sortList}>
          {saved.metrics.map(({ id, visible }, index) => {
            const label = profileMetrics.find((metric) => metric.id === id)?.label;
            const fieldId = 'customization-stat-' + id;
            return <li key={id} data-metric={id}>
              <label htmlFor={fieldId}>{label}</label>
              <button type="button" data-step="-1" disabled={!ready || index === 0} aria-label={label + ' — yuqoriga'} onClick={() => moveMetric(index, -1)}><ArrowUp size={16} /></button>
              <button type="button" data-step="1" disabled={!ready || index === saved.metrics.length - 1} aria-label={label + ' — pastga'} onClick={() => moveMetric(index, 1)}><ArrowDown size={16} /></button>
              <PreferenceSwitch id={fieldId} checked={visible} disabled={!ready} onChange={(checked) => setMetricVisibility(id, checked)} />
            </li>;
          })}
        </ol>
        <p className="profile-sr-only" role="status">{announcement}</p>
      </div>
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
          <div className="customized-profile-layout" data-layout={saved.layout}>
            <div className="customized-profile-hero">
              <ProfileCover appearance={saved} user={user} level={profile?.level} preview
                toolbar={vertical && <div className="profile-cover-toolbar" aria-hidden="true">
                  <span className="profile-preview-share"><Share2 size={15} /> Share profile</span>
                </div>}
                avatar={<span className="profile-preview-avatar">
                  <UserAvatar className="profile-avatar" name={user.fullName} url={user.avatarUrl} />
                  {vertical && <span className="profile-avatar-camera"><Camera size={14} aria-hidden="true" /></span>}
                </span>}
                bannerAction={vertical && <span className="profile-vertical-photo" aria-hidden="true"><ImagePlus size={15} /> Rasmni almashtirish</span>} />
            </div>
            <div className="customized-profile-main">
              <div className="profile-panels">
                <section className="panel profile-panel"><div className="profile-account-heading">
                  <h3>{vertical ? 'Profil ma’lumotlari' : 'Shaxsiy ma’lumotlar'}</h3>
                </div><dl>
                  <dt>Ism va familiya</dt><dd>{user.fullName}</dd>
                  {saved.content.email && <><dt>Email manzili</dt><dd>{user.email}</dd></>}
                </dl></section>
                {profile && <section className="panel profile-panel"><h3>{vertical && <Settings2 size={15} aria-hidden="true" />} O‘quv sozlamalari</h3><dl>
                  <dt>Kunlik yangi so‘zlar</dt><dd>{profile.dailyNewWords}</dd>
                  {vertical ? <div className="profile-preview-sound"><dt>O‘yinlardagi meme ovozlari</dt>
                    <dd aria-label={profile.feedbackAudioEnabled ? 'Yoqilgan' : 'O‘chirilgan'}>
                      <span className="profile-preview-switch" data-on={profile.feedbackAudioEnabled} aria-hidden="true" />
                    </dd></div> : <><dt>O‘yin ovozlari</dt><dd>{profile.feedbackAudioEnabled ? 'Yoqilgan' : 'O‘chirilgan'}</dd></>}
                </dl></section>}
                {vertical && saved.content.email && <section className="panel profile-panel profile-email-status">
                  <h3>{!user.emailVerifiedAt && <TriangleAlert size={15} aria-hidden="true" />} Email holati</h3>
                  <p className={user.emailVerifiedAt ? 'email-verified' : 'email-unverified'}>
                    {user.emailVerifiedAt ? 'Tasdiqlangan' : 'Tasdiqlanmagan'}
                  </p>
                  {!user.emailVerifiedAt && <small>Email manzilingizni tasdiqlash tavsiya etiladi.</small>}
                </section>}
              </div>
              {vertical && <ProfileActivitySummary preview token={token} statistics={statistics} streak={streak} gamesPlayed={gamesPlayed}
                showStatistics={!!saved.content.verticalStatistics} showActivity={!!saved.content.verticalActivity} />}
              <ProfileInsights appearance={saved} user={user} profile={profile} statistics={statistics} forecast={forecast} preview
                showStatistics={!vertical} />
            </div>
          </div>
        </div>
      </div>
      <button type="button" className="button quiet" disabled={!ready} onClick={() => edit(defaultProfileAppearance)}><RotateCcw size={16} /> Standartga qaytarish</button>
      <Link href={routes.profile} className="text-link">Profil sahifasini ochish <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </section>
  </div>;
}
