import LoShuApp from './components/loshu/LoShuApp';

// Sign-in and saved readings need the API and its database. They stay hidden
// until VITE_ACCOUNTS=true is set when the client is built.
const accounts = import.meta.env.VITE_ACCOUNTS === 'true';

export default function App() {
  return <LoShuApp accounts={accounts} />;
}
