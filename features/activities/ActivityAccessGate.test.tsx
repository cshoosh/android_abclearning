import { ActivityAccessGate } from './ActivityAccessGate';

let mockState = { hydrated: true, premium: false, purchaseStatusChecked: true };
jest.mock('../../store/useAppStore', () => ({ useAppStore: () => mockState }));
jest.mock('expo-router', () => ({ Redirect: 'Redirect' }));
jest.mock('../../components/LaunchSplash', () => ({ LaunchSplash: 'Splash' }));

beforeEach(() => { mockState = { hydrated: true, premium: false, purchaseStatusChecked: true }; });

test.each(['/memory', '/animal-homes', '/sound-detective', '/sort-pattern'])(
  '%s does not mount gameplay until access is verified', route => {
    const props = { route, children: 'gameplay' };
    const locked = ActivityAccessGate(props) as React.ReactElement<{ href: string }>;
    expect(locked.type).toBe('Redirect');
    expect(locked.props.href).toBe('/parent-gate?next=premium');
    mockState.purchaseStatusChecked = false;
    expect((ActivityAccessGate(props) as React.ReactElement).type).toBe('Splash');
    mockState.premium = true;
    expect(ActivityAccessGate(props)).toBe('gameplay');
    mockState.hydrated = false;
    expect((ActivityAccessGate(props) as React.ReactElement).type).toBe('Splash');
  },
);

test('starter gameplay remains usable before purchase restoration', () => {
  mockState.purchaseStatusChecked = false;
  expect(ActivityAccessGate({ route: '/more-less-same', children: 'gameplay' })).toBe('gameplay');
});
