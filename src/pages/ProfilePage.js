import { useState } from 'react';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';

function ProfilePage() {
  const { callApi } = useApiAction();
  const { token } = useAppContext();
  const [profile, setProfile] = useState(null);

  const onGetProfile = async () => {
    const data = await callApi('/user/profile', 'GET');
    if (data && !data.error) setProfile(data);
  };

  return (
    <section className="card">
      <h2>Profile</h2>
      <button type="button" disabled={!token} onClick={onGetProfile}>Get Profile</button>
      {profile ? (
        <div className="mt-3">
          <div><strong>Name:</strong> {profile.name}</div>
          <div><strong>Email:</strong> {profile.email}</div>
          <div><strong>Role:</strong> {profile.role}</div>
          <div><strong>Education:</strong> {profile.education}</div>
          <div><strong>Terms Accepted:</strong> {String(profile.termsAccepted)}</div>
          <div><strong>Course:</strong> {profile.course?.name || '-'} ({profile.course?.courseCode || '-'})</div>
        </div>
      ) : null}
    </section>
  );
}

export default ProfilePage;

