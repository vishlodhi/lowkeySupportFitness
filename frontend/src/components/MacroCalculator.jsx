import { useMemo, useState } from 'react';

export function MacroCalculator({ onOpenTrial }) {
  const [age, setAge] = useState(27);
  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState(74);
  const [height, setHeight] = useState(175);
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState('recomp');

  const metrics = useMemo(() => {
    const hMeters = Math.max(1.2, Number(height) / 100);
    const w = Math.max(35, Number(weight));
    const a = Math.max(15, Number(age));
    const bmi = (w / (hMeters * hMeters)).toFixed(1);

    const bmr =
      gender === 'male'
        ? 10 * w + 6.25 * Number(height) - 5 * a + 5
        : 10 * w + 6.25 * Number(height) - 5 * a - 161;

    const tdee = bmr * Number(activity);
    let targetCalories = tdee;
    if (goal === 'fatloss') targetCalories = tdee - 400;
    if (goal === 'muscle') targetCalories = tdee + 280;

    const calories = Math.round(targetCalories);
    const protein = Math.round(w * 1.9);
    const fats = Math.round((calories * 0.25) / 9);
    const carbs = Math.max(60, Math.round((calories - protein * 4 - fats * 9) / 4));

    return { bmi, calories, protein, carbs, fats };
  }, [age, gender, weight, height, activity, goal]);

  return (
    <section id="calculator" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">02 / Nutrition & Metrics</span>
            <h2 className="section-heading">Daily Calorie & Protein Planner</h2>
            <p className="section-lead">
              Get a starting macro target in seconds—our coaches refine this with your InBody scan during onboarding.
            </p>
          </div>
        </div>

        <div className="calc-layout">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="calc-gender">Biological Profile</label>
              <select id="calc-gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="calc-age">Age (years)</label>
              <input id="calc-age" type="number" min="15" max="80" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="calc-weight">Weight (kg)</label>
              <input id="calc-weight" type="number" min="35" max="200" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="calc-height">Height (cm)</label>
              <input id="calc-height" type="number" min="120" max="220" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="calc-activity">Weekly Training Frequency</label>
              <select id="calc-activity" value={activity} onChange={(e) => setActivity(e.target.value)}>
                <option value="1.2">Sedentary (Desk + Minimal Movement)</option>
                <option value="1.375">Light (1–2 workouts/week)</option>
                <option value="1.55">Moderate (3–4 workouts/week)</option>
                <option value="1.725">High (5–6 workouts/week)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="calc-goal">Primary Goal</label>
              <select id="calc-goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="fatloss">Sustainable Fat Loss</option>
                <option value="recomp">Body Recomposition</option>
                <option value="muscle">Lean Muscle Gain</option>
              </select>
            </div>
          </div>

          <div className="calc-results">
            <div>
              <div className="card-meta-row">
                <span className="badge">Estimated Daily Target</span>
                <span className="mono-muted">BMI: {metrics.bmi}</span>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <div className="price-amount">{metrics.calories} kcal</div>
                <p className="card-desc">Recommended daily intake for your chosen goal</p>
              </div>
            </div>

            <div className="macro-boxes">
              <div className="macro-box">
                <strong>{metrics.protein}g</strong>
                <span>Protein</span>
              </div>
              <div className="macro-box">
                <strong>{metrics.carbs}g</strong>
                <span>Carbs</span>
              </div>
              <div className="macro-box">
                <strong>{metrics.fats}g</strong>
                <span>Healthy Fats</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenTrial(`Custom Nutrition + Trial (${metrics.calories} kcal target)`)}
            >
              Get Coach-Reviewed Meal Plan
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
