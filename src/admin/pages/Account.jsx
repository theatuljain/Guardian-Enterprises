import { useEffect, useState } from 'react';
import { TbCheck, TbAlertTriangle } from 'react-icons/tb';
import { PageTitle, Card, Button, TextInput } from '../ui';
import { updatePassword, updateUsername, myUsername } from '../../services/auth';

function Status({ status }) {
  if (!status) return <span className="text-slate-400" />;
  return (
    <span className={`flex items-center gap-1.5 ${status.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
      {status.ok ? <TbCheck /> : <TbAlertTriangle />} {status.text}
    </span>
  );
}

export default function Account() {
  const [username, setUsername] = useState('');
  const [savedName, setSavedName] = useState('');
  const [nameBusy, setNameBusy] = useState(false);
  const [nameStatus, setNameStatus] = useState(null);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwStatus, setPwStatus] = useState(null);

  useEffect(() => {
    myUsername().then((n) => { if (n) { setUsername(n); setSavedName(n); } });
  }, []);

  const saveName = async () => {
    setNameStatus(null);
    if (!username.trim()) return setNameStatus({ ok: false, text: 'Username cannot be empty.' });
    setNameBusy(true);
    try {
      await updateUsername(username);
      setSavedName(username.trim());
      setNameStatus({ ok: true, text: 'Username updated. Use it next time you sign in.' });
    } catch (e) {
      setNameStatus({ ok: false, text: e.message });
    } finally {
      setNameBusy(false);
    }
  };

  const savePassword = async () => {
    setPwStatus(null);
    if (password.length < 8) return setPwStatus({ ok: false, text: 'Use at least 8 characters.' });
    if (password !== confirm) return setPwStatus({ ok: false, text: 'The two passwords do not match.' });
    setPwBusy(true);
    try {
      await updatePassword(password);
      setPassword('');
      setConfirm('');
      setPwStatus({ ok: true, text: 'Password updated.' });
    } catch (e) {
      setPwStatus({ ok: false, text: e.message || 'Could not update the password.' });
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <>
      <PageTitle title="Account" sub="Change your admin username and password." />

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Username" sub="You can sign in with this (or your email).">
          <TextInput label="Username" value={username} onChange={setUsername} placeholder="e.g. your mobile, email or name" />
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="min-w-[120px] flex-1 text-sm"><Status status={nameStatus} /></div>
            <Button disabled={nameBusy || !username.trim() || username.trim() === savedName} onClick={saveName}>{nameBusy ? 'Saving…' : 'Update username'}</Button>
          </div>
        </Card>

        <Card title="Password" sub="Pick a strong password you will remember.">
          <div className="space-y-3">
            <TextInput label="New password" type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
            <TextInput label="Confirm new password" type="password" value={confirm} onChange={setConfirm} placeholder="Repeat the password" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="min-w-[120px] flex-1 text-sm"><Status status={pwStatus} /></div>
            <Button disabled={pwBusy || !password || !confirm} onClick={savePassword}>{pwBusy ? 'Saving…' : 'Update password'}</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
