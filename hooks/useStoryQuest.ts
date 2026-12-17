import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import bundledStoryContent from '../story-packs/v2/stories.json';
import { canPlayStory, createStoryClueChoices, getStoryClueWord, getStoryPrompt, isPremiumStory, type StoryId, type StoryPath, type StoryEnding, type StoryStage, type StoryPackContent } from '../domain/storyQuest';
import { loadStoryContent, downloadStoryMedia } from '../services/storyPacks/storyPackService';
import { useAppStore } from '../store/useAppStore';
import { activityAnalytics } from '../services/analytics';
import { speak } from '../services/audio';
import { translateText } from '../localization';

export function useStoryQuest() {
  const state = useAppStore();
  const [stories, setStories] = useState((bundledStoryContent as StoryPackContent).stories);
  const [selected, setSelected] = useState<StoryId>('star');
  const [stage, setStage] = useState<StoryStage>('library');
  const [chosenPath, setChosenPath] = useState<StoryPath | null>(null);
  const [ending, setEnding] = useState<StoryEnding | null>(null);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [activeClueChoices, setActiveClueChoices] = useState(() => createStoryClueChoices('B'));
  const [media, setMedia] = useState<{ sceneUri: string | null; routeUris: [string | null, string | null]; musicUri: string | null }>({ sceneUri: null, routeUris: [null, null], musicUri: null });
  const request = useRef(0);
  const rewarded = useRef(false);
  const clueAnswered = useRef(false);
  const access = canPlayStory(selected, state.premium);
  const story = stories.find(story => story.id === (access ? selected : 'star')) ?? stories[0];
  const visibleStage = access ? stage : 'library';
  const clueWord = getStoryClueWord(story, chosenPath);
  const clueLetter = clueWord[0];
  const prompt = getStoryPrompt(story, visibleStage, chosenPath, ending, state.language);
  useEffect(() => {
    let active = true;
    void loadStoryContent(bundledStoryContent as StoryPackContent).then(bundle => { if (active) setStories(bundle.stories); }).catch(() => {});
    return () => { active = false; request.current += 1; };
  }, []);
  useEffect(() => { if (!access) { request.current += 1; setSelected('star'); setStage('library'); setMedia({ sceneUri: null, routeUris: [null, null], musicUri: null }); } }, [access]);
  useEffect(() => { if (state.hydrated) speak(prompt, state.voice, state.language); }, [prompt, state.hydrated, state.language, state.voice]);
  useEffect(() => {
    if (visibleStage !== 'action') return;
    const timer = setTimeout(() => setStage('complete'), 2600);
    return () => clearTimeout(timer);
  }, [visibleStage]);
  function chooseStory(id: StoryId) {
    if (!canPlayStory(id, useAppStore.getState().premium)) {
      if (!state.purchaseStatusChecked) return;
      activityAnalytics.locked(); router.push('/parent-gate?next=premium'); return;
    }
    const token = ++request.current;
    activityAnalytics.action('story_start');
    setSelected(id); setStage('welcome'); setChosenPath(null); setEnding(null); setWrongChoice(null); rewarded.current = false;
    setMedia({ sceneUri: null, routeUris: [null, null], musicUri: null });
    // Bundled pictures and speech are ready immediately, including offline.
    if (isPremiumStory(id)) return;
    const started = Date.now();
    void Promise.all((['scene', 'routeOne', 'routeTwo', 'music'] as const).map(asset => downloadStoryMedia(id, asset, () => {}))).then(([sceneUri, first, second, musicUri]) => {
      if (request.current !== token) return;
      setMedia({ sceneUri, routeUris: [first, second], musicUri });
      activityAnalytics.resource(sceneUri && first && second && musicUri ? 'ready' : 'fallback', Date.now() - started);
    }).catch(() => { if (request.current === token) activityAnalytics.resource('fallback', Date.now() - started); });
  }
  function choosePath(id: StoryPath) {
    if (!canPlayStory(selected, useAppStore.getState().premium) || stage !== 'path') return;
    activityAnalytics.action('story_path'); clueAnswered.current = false; setChosenPath(id); setWrongChoice(null);
    setActiveClueChoices(createStoryClueChoices(getStoryClueWord(story, id)[0])); setStage('clue');
  }
  function chooseLetter(letter: string) {
    if (clueAnswered.current || !canPlayStory(selected, useAppStore.getState().premium) || stage !== 'clue') return;
    if (letter !== clueLetter) { setWrongChoice(letter); activityAnalytics.action('retry'); speak(translateText('Try again', state.language), state.voice, state.language); return; }
    clueAnswered.current = true; setWrongChoice(null); setStage('ending');
  }
  function finish(choice: StoryEnding) {
    if (rewarded.current || stage !== 'ending' || !canPlayStory(selected, useAppStore.getState().premium)) return;
    rewarded.current = true; setEnding(choice); setStage('action'); state.reward('story-quest'); activityAnalytics.action('story_ending');
  }
  function replay() { request.current += 1; setStage('library'); setChosenPath(null); setEnding(null); setWrongChoice(null); rewarded.current = false; activityAnalytics.action('replay'); }
  return { state, stories, story, stage: visibleStage, chosenPath, ending, wrongChoice, activeClueChoices, clueWord, prompt, ...media, chooseStory, choosePath, chooseLetter, finish, replay, start: () => { if (stage === 'welcome' && canPlayStory(selected, useAppStore.getState().premium)) setStage('path'); } };
}
