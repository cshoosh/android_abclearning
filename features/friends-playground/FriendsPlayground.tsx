import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ActivityTile, Header, Screen } from '../../components/ui';
import { activityAnalytics } from '../../services/analytics';
import { friends, playgroundTitle } from './friends';
import { usePlaygroundMembership } from './usePlaygroundMembership';

const backdrops = {
  lion: require('../../assets/scenes/count-feed-jungle.jpg'),
  whale: require('../../assets/scenes/count-feed-ocean.jpg'),
  yak: require('../../assets/scenes/count-feed-mountains.jpg'),
  alligator: require('../../assets/scenes/count-feed-pond.jpg'),
};

export default function FriendsPlayground() {
  const membership = usePlaygroundMembership();
  return (
    <Screen>
      <Header title={playgroundTitle} />
      <View style={styles.grid}>
        {friends.map((friend, index) => {
          const locked = friend.requiresPremium && membership === 'free';
          return (
            <ActivityTile
              key={friend.id}
              index={index}
              locked={locked}
              title={friend.title}
              emoji={friend.emoji}
              animalName={friend.name}
              color={friend.color}
              backdrop={backdrops[friend.id]}
              onPress={() => {
                if (locked) {
                  activityAnalytics.locked();
                  router.push('/parent-gate?next=premium');
                } else {
                  router.push({
                    pathname: '/lion-grove',
                    params: { friend: friend.id },
                  });
                }
              }}
            />
          );
        })}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
