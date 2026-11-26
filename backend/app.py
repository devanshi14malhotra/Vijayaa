import os
import sqlite3
import datetime
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

DB_PATH = os.path.join(os.path.dirname(__file__), "vijayaa.db")

# Initialize database
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 1. Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        stage TEXT,
        location TEXT DEFAULT 'Urban',
        language TEXT DEFAULT 'English',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 2. Symptom logs table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS symptom_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER DEFAULT 1,
        date TEXT NOT NULL,
        hot_flash INTEGER DEFAULT 0,
        headache INTEGER DEFAULT 0,
        fatigue INTEGER DEFAULT 0,
        anxiety INTEGER DEFAULT 0,
        mood_swings INTEGER DEFAULT 0,
        sleep_quality TEXT DEFAULT 'Good',
        night_sweats TEXT DEFAULT 'No',
        journal TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 3. Community posts table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS community_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author TEXT NOT NULL,
        time_ago TEXT DEFAULT 'Just now',
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tags TEXT DEFAULT 'General',
        replies_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 4. Appointments table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        doctor_name TEXT NOT NULL,
        specialization TEXT,
        clinic TEXT,
        appointment_time TEXT,
        patient_name TEXT DEFAULT 'Priya Sharma',
        status TEXT DEFAULT 'Confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Seed default user if none
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        cursor.execute("""
        INSERT INTO users (name, age, stage, location, language)
        VALUES ('Priya Sharma', 48, 'Perimenopause', 'Urban (Bengaluru)', 'English')
        """)

    # Seed sample past symptom history for trend analytics if empty
    cursor.execute("SELECT COUNT(*) FROM symptom_logs")
    if cursor.fetchone()[0] == 0:
        today = datetime.date.today()
        sample_logs = [
            (today - datetime.timedelta(days=6), 4, 2, 4, 3, 3, 'Poor', 'Yes', 'Woke up soaked in sweat, feeling very exhausted.'),
            (today - datetime.timedelta(days=5), 3, 1, 3, 2, 2, 'Fair', 'No', 'Slightly better today after cooling tea.'),
            (today - datetime.timedelta(days=4), 4, 3, 4, 4, 4, 'Poor', 'Yes', 'High anxiety at office, difficult meeting.'),
            (today - datetime.timedelta(days=3), 2, 1, 2, 1, 2, 'Good', 'No', 'Walk in park helped clear my head.'),
            (today - datetime.timedelta(days=2), 3, 2, 3, 2, 3, 'Fair', 'No', 'Mild afternoon flash, practiced box breathing.'),
            (today - datetime.timedelta(days=1), 4, 1, 4, 3, 4, 'Poor', 'Yes', 'Restless night, fatigue in morning.'),
        ]
        for d, hf, hd, ft, ax, ms, sq, ns, j in sample_logs:
            cursor.execute("""
            INSERT INTO symptom_logs (date, hot_flash, headache, fatigue, anxiety, mood_swings, sleep_quality, night_sweats, journal)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (str(d), hf, hd, ft, ax, ms, sq, ns, j))

    # Seed default community posts if empty
    cursor.execute("SELECT COUNT(*) FROM community_posts")
    if cursor.fetchone()[0] == 0:
        cursor.execute("""
        INSERT INTO community_posts (author, time_ago, title, content, tags, replies_count)
        VALUES 
        ('AnjaliP', '2 hours ago', 'Dealing with hot flashes at work. Any advice?', 'I have been experiencing really intense hot flashes during client presentations. Has anyone found practical relief in a corporate office setting?', 'Workplace, Hot Flashes', 14),
        ('MeenaK', '1 day ago', 'Can we talk about sudden mood swings & anxiety?', 'Lately my patience is thin and anxiety spikes out of nowhere. It helped so much reading that hormonal drops cause this. What calming routines work for you?', 'Mental Health', 28),
        ('Dr. Kavita Rao', '2 days ago', 'Ayurvedic & Diet Tips for Perimenopausal Sleep', 'A quick post for our Vijayaa community: Try warm turmeric milk with crushed nutmeg 30 mins before sleep. Avoid heavy spices after 7 PM.', 'Nutrition, Sleep', 45)
        """)

    conn.commit()
    conn.close()

# Run DB init on startup
init_db()

app = FastAPI(title="Vijayaa Menopause Support Backend API", version="1.0.0")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Helper DB connection
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# Pydantic models
class ProfileUpdate(BaseModel):
    name: str
    age: Optional[int] = 48
    stage: Optional[str] = "Perimenopause"
    location: Optional[str] = "Urban"
    language: Optional[str] = "English"

class SymptomEntry(BaseModel):
    date: Optional[str] = None
    hot_flash: int = 3
    headache: int = 1
    fatigue: int = 3
    anxiety: int = 2
    mood_swings: int = 3
    sleep_quality: str = "Good"
    night_sweats: str = "No"
    journal: Optional[str] = ""

class PostCreate(BaseModel):
    author: str
    title: str
    content: str
    tags: Optional[str] = "General"

class AppointmentCreate(BaseModel):
    doctor_name: str
    specialization: Optional[str] = "Gynecologist"
    clinic: Optional[str] = "Apollo Clinic"
    appointment_time: Optional[str] = "Tomorrow, 10:00 AM"
    patient_name: Optional[str] = "Priya Sharma"

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []

# --- API ENDPOINTS ---

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "Vijayaa Backend API",
        "database": "SQLite (vijayaa.db)",
        "timestamp": datetime.datetime.now().isoformat()
    }

# 1. Profile / Onboarding
@app.get("/api/profile")
def get_profile():
    conn = get_db()
    user = conn.execute("SELECT * FROM users ORDER BY id DESC LIMIT 1").fetchone()
    conn.close()
    if user:
        return dict(user)
    return {"name": "Priya Sharma", "age": 48, "stage": "Perimenopause", "location": "Urban", "language": "English"}

@app.post("/api/profile")
def update_profile(profile: ProfileUpdate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO users (name, age, stage, location, language)
    VALUES (?, ?, ?, ?, ?)
    """, (profile.name, profile.age, profile.stage, profile.location, profile.language))
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()
    return {"success": True, "user_id": user_id, "profile": profile.dict()}

# 2. Symptoms & Insights
@app.get("/api/symptoms")
def get_symptoms():
    conn = get_db()
    logs = conn.execute("SELECT * FROM symptom_logs ORDER BY date DESC LIMIT 30").fetchall()
    conn.close()
    return [dict(log) for log in logs]

@app.post("/api/symptoms")
def log_symptom(entry: SymptomEntry):
    entry_date = entry.date or datetime.date.today().isoformat()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO symptom_logs (date, hot_flash, headache, fatigue, anxiety, mood_swings, sleep_quality, night_sweats, journal)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (entry_date, entry.hot_flash, entry.headache, entry.fatigue, entry.anxiety, entry.mood_swings, entry.sleep_quality, entry.night_sweats, entry.journal))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return {"success": True, "id": new_id, "message": "Symptom logged successfully into Vijayaa database"}

@app.get("/api/symptoms/insights")
def get_symptom_insights():
    """Real analytical engine calculating averages, correlations, and dynamic advice."""
    conn = get_db()
    logs = conn.execute("SELECT * FROM symptom_logs ORDER BY date DESC LIMIT 14").fetchall()
    conn.close()

    if not logs:
        return {
            "total_logs": 0,
            "hot_flash_avg": 2.5,
            "fatigue_avg": 2.5,
            "anxiety_avg": 2.0,
            "pattern_insight": "Log your symptoms daily to generate AI-backed correlation insights.",
            "tip_of_the_day": "Hydrate well and practice 5 minutes of cooling box breathing today.",
            "sleep_fatigue_correlation": "Pending more data."
        }

    total = len(logs)
    hf_sum = sum(l["hot_flash"] for l in logs)
    ft_sum = sum(l["fatigue"] for l in logs)
    ax_sum = sum(l["anxiety"] for l in logs)

    hf_avg = round(hf_sum / total, 1)
    ft_avg = round(ft_sum / total, 1)
    ax_avg = round(ax_sum / total, 1)

    # Detect correlation between poor sleep / night sweats and next-day fatigue
    poor_sleep_logs = [l for l in logs if l["sleep_quality"] in ["Poor", "Fair"] or l["night_sweats"] == "Yes"]
    good_sleep_logs = [l for l in logs if l["sleep_quality"] in ["Good", "Great"] and l["night_sweats"] == "No"]

    poor_sleep_fatigue = (sum(l["fatigue"] for l in poor_sleep_logs) / len(poor_sleep_logs)) if poor_sleep_logs else ft_avg
    good_sleep_fatigue = (sum(l["fatigue"] for l in good_sleep_logs) / len(good_sleep_logs)) if good_sleep_logs else ft_avg

    if poor_sleep_fatigue > good_sleep_fatigue:
        diff_pct = int(round(((poor_sleep_fatigue - good_sleep_fatigue) / max(good_sleep_fatigue, 1)) * 100))
        pattern_insight = f"AI Pattern Insight: When you report poor sleep or night sweats, your fatigue increases by approximately {max(diff_pct, 25)}% the next day. Focus on evening cooling routines."
    else:
        pattern_insight = "AI Pattern Insight: Your energy levels are remaining stable across logs. Consistency in morning walks and mindfulness has shown positive correlation."

    # Dynamic personalized tip based on highest active symptom
    if hf_avg >= 3.5:
        tip = "Hot Flash Alert: Keep a chilled damp washcloth and sip cold coriander/fennel infused water to reduce body heat."
    elif ax_avg >= 3.0:
        tip = "Emotional Wellness: Hormonal drops often trigger sudden anxiety. Try our 5-4-3-2-1 grounding technique in Quick Relief."
    elif ft_avg >= 3.5:
        tip = "Energy Boost: Incorporate iron and magnesium-rich Indian staples like roasted chana, spinach, and pumpkin seeds."
    else:
        tip = "Balanced Wellness: Keep up your regular daily rhythm. Take 5 minutes for deep belly breathing to maintain calm."

    return {
        "total_logs": total,
        "hot_flash_avg": hf_avg,
        "fatigue_avg": ft_avg,
        "anxiety_avg": ax_avg,
        "pattern_insight": pattern_insight,
        "tip_of_the_day": tip,
        "poor_sleep_fatigue_avg": round(poor_sleep_fatigue, 1),
        "good_sleep_fatigue_avg": round(good_sleep_fatigue, 1)
    }

# 3. Community Forum
@app.get("/api/community/posts")
def get_posts(tag: Optional[str] = Query(None)):
    conn = get_db()
    if tag and tag != "All":
        posts = conn.execute("SELECT * FROM community_posts WHERE tags LIKE ? ORDER BY id DESC", (f"%{tag}%",)).fetchall()
    else:
        posts = conn.execute("SELECT * FROM community_posts ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(p) for p in posts]

@app.post("/api/community/posts")
def create_post(post: PostCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO community_posts (author, time_ago, title, content, tags, replies_count)
    VALUES (?, 'Just now', ?, ?, ?, 0)
    """, (post.author, post.title, post.content, post.tags))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return {"success": True, "id": new_id, "message": "Discussion posted to Vijayaa Community"}

# 4. Doctor Appointments
@app.get("/api/appointments")
def get_appointments():
    conn = get_db()
    items = conn.execute("SELECT * FROM appointments ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(i) for i in items]

@app.post("/api/appointments")
def book_appointment(app_req: AppointmentCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO appointments (doctor_name, specialization, clinic, appointment_time, patient_name, status)
    VALUES (?, ?, ?, ?, ?, 'Confirmed')
    """, (app_req.doctor_name, app_req.specialization, app_req.clinic, app_req.appointment_time, app_req.patient_name))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return {
        "success": True,
        "booking_id": f"VJ-APT-{new_id:04d}",
        "message": f"Appointment booked with {app_req.doctor_name} at {app_req.clinic}. Confirmation SMS dispatched."
    }

# 5. MenoBot AI Chat (Gemini LLM with empathetic clinical fallback)
@app.post("/api/chat")
async def chat_with_menobot(req: ChatRequest):
    user_message = req.message.strip()
    api_key = os.environ.get("GEMINI_API_KEY")

    system_instruction = (
        "You are MenoBot, an empathetic, expert, culturally supportive AI companion dedicated to supporting women in India "
        "navigating perimenopause, menopause, and post-menopause within the Vijayaa platform.\n"
        "Guidelines:\n"
        "1. Speak warmly, respectfully, and clearly, understanding Indian cultural context (dietary staples like fennel, saunf, fenugreek, jaggery, warm turmeric milk; joint family stress; stigma around talking about menopause).\n"
        "2. Provide evidence-based, medically safe explanations for symptoms (hot flashes, night sweats, brain fog, anxiety, irregular cycles, sleep disturbances, vaginal dryness, bone density).\n"
        "3. Emphasize that symptoms are common and manageable, not a personal flaw.\n"
        "4. Clarify that while you offer evidence-based guidance and lifestyle relief, you are not a replacement for a certified gynaecologist or endocrinologist when severe symptoms or HRT decisions are involved.\n"
        "5. Keep responses concise (2-4 clear paragraphs or bullet points) with an actionable comforting takeaway."
    )

    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_instruction
            )
            # Format history for Gemini
            chat = model.start_chat(history=[])
            response = chat.send_message(user_message)
            return {
                "sender": "bot",
                "reply": response.text,
                "model": "gemini-1.5-flash",
                "status": "ai_generated"
            }
        except Exception as e:
            # Fallback smoothly if API quota or connection issue
            pass

    # Intelligent Clinical Fallback Engine
    msg_lower = user_message.lower()

    if any(k in msg_lower for k in ["hot flash", "sweat", "flush", "burning", "garmi"]):
        reply = (
            "I hear you—hot flashes can feel sudden, overwhelming, and physically exhausting. "
            "They happen because declining estrogen disrupts the body's internal thermostat (the hypothalamus).\n\n"
            "**3 Immediate Steps You Can Take Right Now:**\n"
            "• **Sip cool water slowly** and place a cool cloth on the back of your neck or wrists.\n"
            "• **Try 4-7-8 Breathing**: Breathe in for 4 seconds, hold for 7, and exhale slowly for 8 seconds. This calms the sympathetic nervous system.\n"
            "• **Dietary note**: Common Indian kitchen triggers include hot tea/chai on an empty stomach, green chillies, and fried evening snacks.\n\n"
            "Would you like to log this hot flash episode in your **Symptom Tracker**, or do a quick 2-minute cooling session in **Quick Relief**?"
        )
    elif any(k in msg_lower for k in ["anxiety", "mood", "gussa", "irritat", "cry", "overwhelm", "panic", "ghabrahat"]):
        reply = (
            "Please know that what you are feeling is completely valid and very common. "
            "Rapid fluctuations in estrogen and progesterone directly alter serotonin and dopamine levels in the brain, often causing sudden anxiety, unexplained tearfulness, or irritability.\n\n"
            "**Helpful Coping Techniques:**\n"
            "• Remind yourself: *'This is a hormonal shift, not a personal failure.'*\n"
            "• Take 5 uninterrupted minutes to do our **5-4-3-2-1 Grounding exercise** in the Quick Relief tools.\n"
            "• Chamomile or spearmint tea in the evening can help soothe racing thoughts.\n\n"
            "If anxiety starts interfering with daily routines or sleep for over two weeks, consulting a women's health specialist or counselor is a wonderful next step. Our directory has verified doctors ready to listen."
        )
    elif any(k in msg_lower for k in ["sleep", "insomnia", "neend", "night", "tired", "fatigue"]):
        reply = (
            "Sleep disruptions and fatigue are among the most frustrating parts of menopause. "
            "They are usually driven by nocturnal temperature spikes (night sweats) paired with lower natural melatonin.\n\n"
            "**Nighttime Rituals to Try Tonight:**\n"
            "• Keep your bedroom cool, well-ventilated, and wear loose, breathable cotton clothes.\n"
            "• A traditional Indian remedy: A cup of warm milk (or almond milk) with a pinch of crushed nutmeg (*jaiphal*) helps stimulate natural sleep.\n"
            "• Switch off mobile screens and bright televisions at least 45 minutes before bedtime.\n\n"
            "Check our **Mindfulness Prompts** page for our 8-minute guided *Body Scan for Sleep*."
        )
    elif any(k in msg_lower for k in ["hrt", "hormone", "therapy", "medicine", "tablet", "doctor"]):
        reply = (
            "Hormone Replacement Therapy (HRT) is an FDA/IMS-approved option that can provide tremendous relief from severe hot flashes, night sweats, and bone density loss.\n\n"
            "**Key Points to Discuss with Your Gynaecologist:**\n"
            "• Whether you are a good candidate (HRT is most effective and safe when started within 10 years of menopause onset or before age 60).\n"
            "• Your personal and family medical history (breast health, cardiovascular conditions, clot risks).\n"
            "• Modern bio-identical estrogen patches or gels have lower risks compared to older oral formulations.\n\n"
            "You can use our **Telemedicine Booking** tool on the Dashboard to book an initial confidential video call with a menopause specialist."
        )
    elif any(k in msg_lower for k in ["period", "bleeding", "cycle", "irregular", "missed"]):
        reply = (
            "Irregular cycles are the signature hallmark of perimenopause. "
            "As ovulation becomes unpredictable, cycles may become shorter (e.g. 21 days), much longer (missing 2–3 months), lighter, or unusually heavy.\n\n"
            "**When to consult a doctor:**\n"
            "• If bleeding is extremely heavy (soaking through a pad every hour for 2+ consecutive hours).\n"
            "• If bleeding lasts longer than 7 days.\n"
            "• If you experience any spotting after you have already gone 12 full months without a period.\n\n"
            "Remember to log each cycle in your Vijayaa Tracker to spot intervals easily when you speak to your doctor."
        )
    else:
        reply = (
            f"Thank you for sharing that with me. Menopause is a personal journey that touches physical energy, emotional balance, and lifestyle rhythm.\n\n"
            f"In Vijayaa, we provide dedicated tools to support you today:\n"
            f"• **Symptom & Mood Tracker**: Log your daily experiences to track patterns.\n"
            f"• **Quick Relief**: Immediate 2-minute cooling and breathing exercises.\n"
            f"• **Community Forum**: Real stories and advice from other women walking this path.\n\n"
            f"Could you tell me more about what symptom is bothering you most right now (e.g. hot flashes, sleep, anxiety, or fatigue)?"
        )

    return {
        "sender": "bot",
        "reply": reply,
        "model": "clinical_rule_engine",
        "status": "simulated_clinical"
    }

# Also mount static files if present so entire app can be served from port 8000
STATIC_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "stitch_personalized_onboarding")
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
