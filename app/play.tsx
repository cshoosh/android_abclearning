import Head from 'expo-router/head';
import { default as HomeScreen } from '../features/home/HomeScreen';

export default function PlayPage() {
  return (
    <>
      <Head>
        <title>Play ABC Friends</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <HomeScreen />
    </>
  );
}
