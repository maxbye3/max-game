import { requireElement } from '../core/dom.js';
import { createGameAudio } from '../core/audio-mute.js';
import { beginDialogueAudio } from '../core/dialogue-audio.js';
import { setProfileImage } from '../core/profile-images.js';
import { CHARACTER_DIALOGUE_LINES } from '../generated/dialogues/index.js';
import { addGift, hasGift, nextGiftLine, SUZANNE_ITEM } from '../core/inventory-gifts.js';
import { ArtGalleryController } from './art-gallery.js';

interface SuzanneDialogueElements {
  dialogue: HTMLElement;
  speaker: HTMLElement;
  line: HTMLElement;
  profile: HTMLImageElement;
  confirmation: HTMLElement;
  progress: HTMLElement;
  next: HTMLButtonElement;
  question: HTMLElement;
  options: HTMLElement;
  artOptions: HTMLElement;
  yes: HTMLButtonElement;
  no: HTMLButtonElement;
  codec: HTMLElement;
  codecContinue: HTMLButtonElement;
}

type SuzanneDialogueStage = 'opening' | 'choice' | 'gift' | 'callIntro' | 'codec' | 'gallery' | 'done';

export class SuzanneDialogueController {
  private stage: SuzanneDialogueStage = 'done';
  private open = false;
  private readonly ringtone = createGameAudio('../audio/art-house/codec.mp3');
  private readonly codecOn = createGameAudio('../audio/art-house/on.mp3');
  private readonly codecOff = createGameAudio('../audio/art-house/off.mp3');
  private advanceTimer: number | null = null;
  private readonly artGallery: ArtGalleryController;

  public constructor(
    private readonly elements: SuzanneDialogueElements,
    private readonly openDialogue: () => void,
    private readonly closeDialogue: () => void,
  ) {
    this.artGallery = new ArtGalleryController(() => {
      if (this.open) {
        this.elements.dialogue.hidden = false;
        this.showCallIntro();
      }
    });
  }

  public bind(): void {
    this.elements.yes.addEventListener('click', () => this.chooseArt(true));
    this.elements.no.addEventListener('click', () => this.chooseArt(false));
    this.elements.codecContinue.addEventListener('click', () => this.returnFromCodec());
  }

  public start(): void {
    this.openDialogue();
    beginDialogueAudio('Suzanne', '../');
    this.open = true;
    this.stage = 'opening';
    this.elements.speaker.textContent = 'Suzanne';
    setProfileImage(this.elements.profile, 'Suzanne', '../');
    this.elements.line.textContent = CHARACTER_DIALOGUE_LINES.suzanne[0] ?? '';
    this.elements.question.hidden = true;
    this.elements.options.hidden = true;
    this.elements.artOptions.hidden = true;
    this.elements.progress.hidden = true;
    this.elements.next.hidden = false;
    this.elements.dialogue.hidden = false;
  }

  public next(): void {
    if (!this.open) return;
    if (this.stage === 'opening' && !hasGift(SUZANNE_ITEM)) {
      this.stage = 'gift';
      this.elements.line.textContent = nextGiftLine();
      addGift(SUZANNE_ITEM);
      this.elements.confirmation.textContent = 'An item has been added to your inventory.';
      this.elements.confirmation.hidden = false;
    } else if (this.stage === 'opening' || this.stage === 'gift') {
      this.stage = 'choice';
      this.elements.confirmation.hidden = true;
      this.elements.line.textContent = "Would you like to see some of Max's art?";
      this.elements.next.hidden = true;
      this.elements.artOptions.hidden = false;
    }
  }

  public stop(): void {
    this.artGallery.hide();
    this.stopRingtone();
    this.codecOn.pause();
    this.codecOn.currentTime = 0;
    this.codecOff.pause();
    this.codecOff.currentTime = 0;
    if (this.advanceTimer !== null) {
      window.clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    this.open = false;
    this.stage = 'done';
    this.elements.codec.hidden = true;
    this.elements.artOptions.hidden = true;
  }

  private chooseArt(viewArt: boolean): void {
    if (!this.open || this.stage !== 'choice') return;
    this.elements.artOptions.hidden = true;
    if (viewArt) {
      this.stage = 'gallery';
      this.elements.dialogue.hidden = true;
      this.artGallery.open();
    } else {
      this.showCallIntro();
    }
  }

  private showCallIntro(): void {
    this.stage = 'callIntro';
    this.elements.line.textContent = "Ooo hang on I'm getting a call";
    this.elements.next.hidden = true;
    this.elements.artOptions.hidden = true;
    this.playRingtone();
    if (this.advanceTimer !== null) window.clearTimeout(this.advanceTimer);
    this.advanceTimer = window.setTimeout(() => {
      this.advanceTimer = null;
      if (!this.open) return;
      this.stage = 'codec';
      this.stopRingtone();
      this.codecOn.currentTime = 0;
      void this.codecOn.play().catch(() => {});
      this.elements.dialogue.hidden = true;
      this.elements.codec.hidden = false;
      this.elements.codecContinue.focus();
    }, 1400);
  }

  private returnFromCodec(): void {
    if (!this.open || this.stage !== 'codec') return;
    this.stopRingtone();
    this.codecOn.pause();
    this.codecOn.currentTime = 0;
    this.codecOff.currentTime = 0;
    void this.codecOff.play().catch(() => {});
    this.stage = 'done';
    this.elements.codec.hidden = true;
    this.elements.dialogue.hidden = false;
    this.closeDialogue();
  }

  private stopRingtone(): void {
    this.ringtone.pause();
    this.ringtone.currentTime = 0;
  }

  private playRingtone(): void {
    this.stopRingtone();
    void this.ringtone.play().catch(() => {});
  }
}

export function createSuzanneDialogue(open: () => void, close: () => void): SuzanneDialogueController {
  return new SuzanneDialogueController({
    dialogue: requireElement('#noel-dialogue'),
    speaker: requireElement('#noel-speaker'),
    line: requireElement('#noel-dialogue-line'),
    profile: requireElement<HTMLImageElement>('#noel-dialogue-profile'),
    confirmation: requireElement('#noel-gift-confirmation'),
    progress: requireElement('#noel-dialogue-progress'),
    next: requireElement<HTMLButtonElement>('#noel-dialogue-next'),
    question: requireElement('#noel-dialogue-question'),
    options: requireElement('#noel-dialogue-options'),
    artOptions: requireElement('#josh-dialogue-options'),
    yes: requireElement<HTMLButtonElement>('#josh-yes'),
    no: requireElement<HTMLButtonElement>('#josh-no'),
    codec: requireElement('#josh-codec'),
    codecContinue: requireElement<HTMLButtonElement>('#josh-codec-continue'),
  }, open, close);
}
