import { redirect } from 'next/navigation';
import { hasOwner, MIN_PASSWORD, setupCodeProblem } from '../../../core/auth.js';
import Gate from '../../../core/admin/Gate.jsx';
import SetupForm from '../../../core/admin/SetupForm.jsx';
import config from '../../../site.config.js';

export default async function SetupPage() {
  if (await hasOwner()) redirect('/admin');
  const needsCode = Boolean(process.env.SETUP_CODE);
  return (
    <Gate title="Set up your website" text="Five short answers, and your website is ready. You can change everything later.">
      {!needsCode && setupCodeProblem('') ? <p className="notice bad">{setupCodeProblem('')}</p> : (
        <SetupForm needsCode={needsCode} minPassword={MIN_PASSWORD} name={config.business.name} />
      )}
    </Gate>
  );
}
