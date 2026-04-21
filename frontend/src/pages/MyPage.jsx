import { useEffect, useState } from 'react';
import { memberService, startSocialLink } from '../services/memberService';
import { showSuccess, showConfirm, showApiError, showToast } from '../utils/alert';
import { getUser, setUser } from '../utils/auth';

const PROVIDERS = [
  { key: 'kakao',  name: '카카오',   bg: '#FEE500', fg: '#191919' },
  { key: 'naver',  name: '네이버',   bg: '#03C75A', fg: '#ffffff' },
  { key: 'google', name: 'Google',  bg: '#ffffff', fg: '#1f1f1f' },
];

export default function MyPage() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  // profile edit
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');

  // phone verification
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState('');

  const load = async () => {
    try {
      const data = await memberService.getMe();
      setMe(data);
      setNickname(data.nickname || '');
      setEmail(data.email || '');
      setPhone(data.phone || '');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSaveProfile = async () => {
    try {
      const updated = await memberService.updateProfile({ nickname, email });
      // 세션 스토리지 동기화
      const current = getUser() || {};
      setUser({
        ...current,
        nickname: updated?.nickname || nickname,
        name: updated?.name || current.name,
        email: updated?.email || email,
      });
      showToast('프로필이 저장되었습니다.');
      load();
    } catch (e) {
      showApiError(e, '저장 실패');
    }
  };

  const handleRequestCode = async () => {
    if (!phone) { setPhoneMsg('전화번호를 입력하세요.'); return; }
    try {
      await memberService.requestPhoneCode(phone);
      setCodeSent(true);
      setPhoneMsg('인증번호를 발송했습니다. (유효시간 5분)');
    } catch (e) {
      setPhoneMsg(e.response?.data?.message || '발송 실패');
    }
  };

  const handleVerifyCode = async () => {
    try {
      await memberService.verifyPhoneCode(phone, code);
      setPhoneMsg('본인인증이 완료되었습니다 ✓');
      setCodeSent(false);
      setCode('');
      load();
    } catch (e) {
      setPhoneMsg(e.response?.data?.message || '인증 실패');
    }
  };

  const handleLink = (provider) => startSocialLink(provider);

  const handleUnlink = async (provider) => {
    const ok = await showConfirm(`${provider} 연동을 해제할까요?`, { confirmText: '해제', danger: true });
    if (!ok) return;
    try {
      await memberService.unlinkSocial(provider);
      showToast('연동이 해제되었습니다.');
      load();
    } catch (e) {
      showApiError(e, '해제 실패');
    }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-6 py-12 text-neutral-500">불러오는 중...</div>;
  if (!me)     return <div className="max-w-3xl mx-auto px-6 py-12 text-neutral-500">로그인이 필요합니다.</div>;

  const linkedMap = Object.fromEntries(
    (me.socialAccounts || me.socials || []).map(s => [String(s.provider || '').toLowerCase(), s])
  );

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-serif mb-1">마이페이지</h1>
        <p className="text-neutral-500 text-sm">내 정보와 계정 연동을 관리합니다</p>
      </div>

      {/* 프로필 */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-serif">프로필</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-neutral-500 mb-1.5">아이디</label>
            <input className="input bg-neutral-50" value={me.username} disabled />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1.5">닉네임</label>
            <input className="input" value={nickname} onChange={e => setNickname(e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-neutral-500 mb-1.5">이메일</label>
            <input className="input" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end">
          <button className="btn-primary" onClick={handleSaveProfile}>저장</button>
        </div>
      </section>

      {/* 전화번호 본인인증 */}
      <section className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-serif">전화번호 본인인증</h2>
          {me.phoneVerified
            ? <span className="chip bg-green-50 text-green-700 border-green-200">인증 완료</span>
            : <span className="chip bg-amber-50 text-amber-700 border-amber-200">미인증</span>}
        </div>
        <p className="text-sm text-neutral-500">
          부정 투표 방지를 위해 투표 참여 전 전화번호 본인인증이 필요합니다.
        </p>
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="010-1234-5678" value={phone} onChange={e => setPhone(e.target.value)} />
          <button className="btn-outline whitespace-nowrap" onClick={handleRequestCode}>
            {codeSent ? '재발송' : '인증번호 받기'}
          </button>
        </div>
        {codeSent && (
          <div className="flex gap-2">
            <input className="input flex-1" placeholder="6자리 인증번호" value={code} onChange={e => setCode(e.target.value)} maxLength={6} />
            <button className="btn-primary whitespace-nowrap" onClick={handleVerifyCode}>확인</button>
          </div>
        )}
        {phoneMsg && <p className="text-sm text-neutral-600">{phoneMsg}</p>}
      </section>

      {/* 소셜 계정 */}
      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-serif">소셜 계정 연동</h2>
        <p className="text-sm text-neutral-500">하나의 계정에 여러 소셜 계정을 연동할 수 있습니다.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PROVIDERS.map(p => {
            const linked = linkedMap[p.key];
            return (
              <div key={p.key} className="border border-neutral-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{p.name}</span>
                  {linked
                    ? <span className="chip bg-green-50 text-green-700 border-green-200">연동됨</span>
                    : <span className="chip">미연동</span>}
                </div>
                {linked ? (
                  <div className="space-y-2">
                    <p className="text-xs text-neutral-500 truncate">{linked.socialEmail || linked.socialName || '-'}</p>
                    <button className="btn-outline w-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleUnlink(p.key)}>
                      연동 해제
                    </button>
                  </div>
                ) : (
                  <button
                    className="w-full h-10 rounded-full text-sm font-medium border"
                    style={{ background: p.bg, color: p.fg, borderColor: p.bg === '#ffffff' ? '#e5e7eb' : p.bg }}
                    onClick={() => handleLink(p.key)}
                  >
                    연동하기
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
