import { expect, test } from '@playwright/test';

test('plays separate word audio, then starts and resumes the sentence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/chengyu');
  const wheel = page.getByRole('listbox', { name: 'Chengyu wählen' });
  await wheel.press('ArrowRight');
  await wheel.press('ArrowRight');
  await page.getByRole('button', { name: 'Diesen Satz lernen' }).click();

  const timeline = page.getByTestId('chengyu-sentence-timeline');
  const study = page.getByRole('region', { name: 'Satz und Wiedergabe' });
  const word = timeline.getByRole('button', { name: '中文 anhören', exact: true });
  const chooseStart = page.getByRole('button', { name: 'Startpunkt wählen' });
  const player = page.getByTestId('chengyu-sentence-audio');
  const wordPlayer = page.getByTestId('chengyu-word-audio');
  await expect(study).toHaveCSS('display', 'grid');
  expect(await study.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  await expect(word).toContainText('Zhōngwén');
  await expect(word).toContainText('chung¹-wen²');
  await expect(word).toContainText('Chinesisch');
  await page.getByRole('radio', { name: '0,8×', exact: true }).click();
  const recording = page.waitForResponse('**/audio/chengyu/words/openrouter-3-4.mp3');
  await word.click();
  expect((await recording).ok()).toBe(true);
  await expect(word).toHaveAttribute('aria-current', 'true');
  await expect.poll(() => wordPlayer.evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  expect(await player.evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBe(0);
  expect(await wordPlayer.evaluate((audio: HTMLAudioElement) => audio.playbackRate)).toBe(0.8);
  expect(await player.evaluate((audio: HTMLAudioElement) => audio.playbackRate)).toBe(0.8);

  await chooseStart.click();
  await expect(chooseStart).toHaveAttribute('aria-pressed', 'true');
  await timeline.getByRole('button', { name: 'Startpunkt bei 中文 setzen', exact: true }).click();
  await expect(chooseStart).toHaveAttribute('aria-pressed', 'false');
  await expect(timeline.locator('[data-start]')).toContainText('中文');
  await page.getByRole('button', { name: 'Ab Marke hören', exact: true }).click();
  await expect.poll(() => wordPlayer.evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true);
  await expect(word).toHaveAttribute('aria-current', 'true');
  await expect.poll(() => player.evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0.8);

  const particle = timeline.getByRole('button', { name: '把 anhören', exact: true });
  await particle.click();
  await expect(wordPlayer).toHaveAttribute('src', '/audio/chengyu/words/openrouter-3-3.mp3');
  await expect.poll(() => player.evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true);
  const pausedTime = await player.evaluate((audio: HTMLAudioElement) => audio.currentTime);
  expect(pausedTime).toBeGreaterThan(0.8);
  await page.getByRole('button', { name: 'Fortsetzen', exact: true }).click();
  await expect.poll(() => player.evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(pausedTime);
  await expect.poll(() => wordPlayer.evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(true);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
});

test('repeats only familiar sentences and keeps playing across lessons', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/chengyu');
  await page.getByRole('button', { name: 'Diesen Satz lernen' }).click();
  const queue = page.getByRole('region', { name: 'Passiv hören' });
  const passiveAudio = page.getByTestId('passive-listening-audio');

  await page.getByRole('button', { name: 'Passiv hören', exact: true }).click();
  await expect(queue.getByText(/Markiere beim aktiven Hören/)).toBeVisible();
  await expect(passiveAudio).not.toHaveAttribute('src');
  await page.getByRole('button', { name: 'Satz ist vertraut' }).click();
  await expect(page.getByRole('button', { name: 'Als vertraut markiert' })).toBeDisabled();
  await page.getByRole('button', { name: 'Nächster Satz' }).click();
  await page.getByRole('button', { name: 'Satz ist vertraut' }).click();
  await expect(queue.getByRole('listitem')).toHaveCount(2);

  await queue.getByRole('button', { name: 'Passiv hören starten' }).click();
  await expect(queue.getByRole('status')).toHaveText('Wiedergabe läuft');
  await expect(passiveAudio).toHaveAttribute('src', '/audio/chengyu/sentences/openrouter-1.mp3');
  await page.getByRole('button', { name: 'Menü öffnen' }).click();
  await page.getByRole('link', { name: 'Zahlen', exact: true }).click();
  await expect(page).toHaveURL(/\/zahlen$/);
  await expect.poll(() => passiveAudio.evaluate((audio: HTMLAudioElement) => audio.paused)).toBe(false);

  for (const id of [2, 1]) {
    await expect.poll(() => passiveAudio.evaluate((audio: HTMLAudioElement) => Number.isFinite(audio.duration))).toBe(true);
    await passiveAudio.evaluate((audio: HTMLAudioElement) => { audio.currentTime = audio.duration - 0.06; });
    await expect(passiveAudio).toHaveAttribute('src', `/audio/chengyu/sentences/openrouter-${id}.mp3`);
  }

  await page.getByRole('banner').getByRole('button', { name: 'Passiv hören stoppen' }).click();
  await expect(passiveAudio).not.toHaveAttribute('src');
  await expect(page.getByRole('button', { name: 'Passiv hören stoppen' })).toHaveCount(0);
});
