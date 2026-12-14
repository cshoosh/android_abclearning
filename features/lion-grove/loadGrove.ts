import type { Friend } from '../friends-playground/friends';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import type { AppLanguage } from '../../localization';

export async function loadGrove(language: AppLanguage, effects: boolean, friend: Friend['id']) {
  const modules = {
    lion: require('../../assets/lion-grove/game.html'),
    whale: require('../../assets/lion-grove/whale.html'),
    yak: require('../../assets/lion-grove/yak.html'),
    alligator: require('../../assets/lion-grove/alligator.html'),
  };
  const asset = Asset.fromModule(modules[friend]);
  let html: string;
  if (Platform.OS === 'web') {
    const response = await fetch(asset.uri);
    if (!response.ok) throw new Error(String(response.status));
    html = await response.text();
  } else {
    await asset.downloadAsync();
    html = await new File(asset.localUri ?? asset.uri).text();
  }
  return html.replace(
    '<html lang="en">',
    `<html lang="${language}" data-friend="${friend}" data-effects="${effects ? 'on' : 'off'}">`,
  );
}
