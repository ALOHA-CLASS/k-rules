import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signupService } from '../services/signupService';
import { showApiError, showSuccess, showToast } from '../utils/alert';

const Step = ({ active, done, index, label }) => (
  <div className="flex items-center gap-2">
    <div
      className={`w-7 h-7 rounded-full grid place-items-center text-xs font-medium border ${
        done
          ? 'bg-neutral-900 text-white border-neutral-900'
          : active
            ? 'bg-white text-neutral-900 border-neutral-900'
            : 'bg-white text-neutral-400 border-neutral-200'
      }`}
    >
      {done ? '✓' : index}
    </div>
    <span className={`text-sm ${active || done ? 'text-neutral-900' : 'text-neutral-400'}`}>{label}</span>
  </div>
);

const Divider = () => <div className="flex-1 h-px bg-neutral-200 mx-3" />;

const Signup = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: 기본정보, 2: 전화번호 인증, 3: 완료

  // step 1
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');

  const [usernameStatus, setUsernameStatus] = useState(null); // null | 'checking' | 'ok' | 'taken' | 'invalid'
  const [emailStatus, setEmailStatus] = useState(null);

  // step 2
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [phoneSent, setPhoneSent] = useState(false);
  const [phoneVerifyToken, setPhoneVerifyToken] = useState('');
  const [remaining, setRemaining] = useState(0); // 재전송 쿨다운(초)
  const [codeExpires, setCodeExpires] = useState(0); // 코드 만료(초)

  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  /* -------- 실시간 중복 확인 (debounce) -------- */
  useEffect(() => {
    const v = username.trim();
    if (!v) { setUsernameStatus(null); return; }
    if (v.length < 3) { setUsernameStatus('invalid'); return; }
    setUsernameStatus('checking');
    const t = setTimeout(async () => {
      try {
        const ok = await signupService.checkUsername(v);
        setUsernameStatus(ok ? 'ok' : 'taken');
      } catch { setUsernameStatus(null); }
    }, 400);
    return () => clearTimeout(t);
  }, [username]);

  useEffect(() => {
    const v = email.trim();
    if (!v) { setEmailStatus(null); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setEmailStatus('invalid'); return; }
    setEmailStatus('checking');
    const t = setTimeout(async () => {
      try {
        const ok = await signupService.checkEmail(v);
        setEmailStatus(ok ? 'ok' : 'taken');
      } catch { setEmailStatus(null); }
    }, 400);
    return () => clearTimeout(t);
  }, [email]);

  /* -------- 타이머 -------- */
  useEffect(() => {
    if (remaining <= 0 && codeExpires <= 0) return;
    timerRef.current = setInterval(() => {
      setRemaining(r => (r > 0 ? r - 1 : 0));
      setCodeExpires(e => (e > 0 ? e - 1 : 0));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [remaining, codeExpires]);

  const formatSec = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* -------- Step1 검증 -------- */
  const canProceedStep1 =
    usernameStatus === 'ok' &&
    emailStatus === 'ok' &&
    password.length >= 6 &&
    password === password2;

  const handleNextFromStep1 = (e) => {
    e.preventDefault();
    if (!canProceedStep1) return;
    setStep(2);
  };

  /* -------- Step2 전화번호 -------- */
  const handleRequestCode = async () => {
    if (!/^01[0-9]{8,9}$/.test(phone.replace(/[^0-9]/g, ''))) {
      showToast('올바른 휴대폰 번호를 입력해주세요.', 'warning');
      return;
    }
    setLoading(true);
    try {
      await signupService.requestPhoneCode(phone);
      setPhoneSent(true);
      setRemaining(30);      // 재발송 쿨다운
      setCodeExpires(180);   // 3분
      setPhoneVerifyToken('');
      showToast('인증번호를 발송했습니다.', 'success');
    } catch (err) {
      showApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!/^[0-9]{6}$/.test(code)) {
      showToast('인증번호 6자리를 입력해주세요.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const token = await signupService.verifyPhoneCode(phone, code);
      setPhoneVerifyToken(token);
      setCodeExpires(0);
      showToast('전화번호 인증이 완료되었습니다.', 'success');
    } catch (err) {
      showApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!phoneVerifyToken) {
      showToast('전화번호 인증을 먼저 완료해주세요.', 'warning');
      return;
    }
    setLoading(true);
    try {
      await signupService.register({
        username: username.trim(),
        email: email.trim(),
        password,
        phone,
        phoneVerifyToken,
        nickname: nickname.trim() || username.trim(),
      });
      setStep(3);
      await showSuccess('회원가입 완료', '이제 로그인 해주세요.');
      navigate('/login');
    } catch (err) {
      showApiError(err);
    } finally {
      setLoading(false);
    }
  };

  /* -------- 렌더링 헬퍼 -------- */
  const hint = (status) => {
    switch (status) {
      case 'checking': return <span className="text-neutral-400">확인 중...</span>;
      case 'ok':       return <span className="text-emerald-600">사용 가능합니다</span>;
      case 'taken':    return <span className="text-red-600">이미 사용 중입니다</span>;
      case 'invalid':  return <span className="text-red-600">형식이 올바르지 않습니다</span>;
      default: return <span className="text-transparent">.</span>;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-serif mb-2">국룰과 함께 시작하기</h1>
          <p className="text-neutral-500">몇 가지 정보만 입력하면 끝나요</p>
        </div>

        {/* 단계 인디케이터 */}
        <div className="flex items-center mb-6 px-1">
          <Step index={1} label="기본 정보" active={step === 1} done={step > 1} />
          <Divider />
          <Step index={2} label="전화번호 인증" active={step === 2} done={step > 2} />
          <Divider />
          <Step index={3} label="완료" active={step === 3} done={step > 3} />
        </div>

        <div className="card p-8">
          {step === 1 && (
            <form onSubmit={handleNextFromStep1} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">아이디</label>
                <input
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="3자 이상"
                  autoComplete="username"
                  required
                />
                <div className="text-xs mt-1.5 h-4">{hint(usernameStatus)}</div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">이메일</label>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
                <div className="text-xs mt-1.5 h-4">{hint(emailStatus)}</div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">닉네임 <span className="text-neutral-400">(선택)</span></label>
                <input
                  className="input"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="표시될 이름"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">비밀번호</label>
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상"
                  autoComplete="new-password"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">비밀번호 확인</label>
                <input
                  className="input"
                  type="password"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <div className="text-xs mt-1.5 h-4">
                  {password2 && password !== password2 ? (
                    <span className="text-red-600">비밀번호가 일치하지 않습니다</span>
                  ) : <span className="text-transparent">.</span>}
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full h-11"
                disabled={!canProceedStep1}
              >
                다음
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-neutral-500 mb-1.5">휴대폰 번호</label>
                <div className="flex gap-2">
                  <input
                    className="input flex-1"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01012345678"
                    disabled={!!phoneVerifyToken}
                  />
                  <button
                    type="button"
                    onClick={handleRequestCode}
                    disabled={loading || remaining > 0 || !!phoneVerifyToken}
                    className="px-4 h-11 rounded-full text-sm font-medium border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {remaining > 0 ? `재발송 (${remaining}s)` : phoneSent ? '재발송' : '인증번호 요청'}
                  </button>
                </div>
              </div>

              {phoneSent && (
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1.5">
                    인증번호 {codeExpires > 0 && <span className="text-neutral-400 ml-1">남은 시간 {formatSec(codeExpires)}</span>}
                  </label>
                  <div className="flex gap-2">
                    <input
                      className="input flex-1 tracking-widest text-center"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="6자리"
                      disabled={!!phoneVerifyToken}
                    />
                    <button
                      type="button"
                      onClick={handleVerifyCode}
                      disabled={loading || code.length !== 6 || !!phoneVerifyToken}
                      className="px-4 h-11 rounded-full text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      확인
                    </button>
                  </div>
                  {phoneVerifyToken && (
                    <div className="text-xs text-emerald-600 mt-1.5">✓ 인증이 완료되었습니다</div>
                  )}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 h-11 rounded-full border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition"
                >
                  이전
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!phoneVerifyToken || loading}
                  className="flex-1 btn-primary h-11"
                >
                  {loading ? '처리 중...' : '가입 완료'}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-6">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center text-2xl mb-3">✓</div>
              <p className="text-neutral-700">회원가입이 완료되었습니다</p>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-neutral-500 mt-6">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-neutral-900 font-medium underline underline-offset-4">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
