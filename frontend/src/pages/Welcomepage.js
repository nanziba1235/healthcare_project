import React from "react";
import { useNavigate } from "react-router-dom";

export default function WelcomePage() {
    const navigate = useNavigate();

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.nav}>
                <div style={styles.logo}>
                    <div style={styles.logoIcon}>❤</div>
                    <span style={styles.logoText}>HealthCare+</span>
                </div>

                <div style={{ flex: 1 }} />

                <button style={styles.btnPrimary} onClick={() => navigate("/login")}>
                    Get Started →
                </button>
            </nav>

            {/* HERO */}
            <div style={styles.hero}>

                {/* LEFT */}
                <div style={styles.left}>
                    <div style={styles.tag}>🌐 Next-Gen Healthcare</div>

                    <h1 style={styles.title}>
                        Your Health,<br />
                        <span style={styles.titleSpan}>Our Priority</span>
                    </h1>

                    <p style={styles.sub}>
                        Experience healthcare reimagined with our modern digital platform.
                        Seamlessly connect patients, doctors, and administrators.
                    </p>

                    <div style={styles.btnGroup}>
                        <button style={styles.btnPrimary} onClick={() => navigate("/login")}>
                            Start Your Journey →
                        </button>

                        <button style={styles.btnOutline}>
                            Learn More
                        </button>
                    </div>

                    {/* STATS */}
                    <div style={styles.stats}>
                        <div style={styles.statCard}>🏥 120+ Hospitals</div>
                        <div style={styles.statCard}>🩺 50+ Doctors</div>
                    </div>
                </div>

                {/* RIGHT */}
                <div style={styles.right}>
                    <img
                        src="https://images.unsplash.com/photo-1584982751601-97dcc096659c"
                        alt="Healthcare"
                        style={styles.image}
                    />
                </div>

            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        padding: 28,
        background: "linear-gradient(135deg, #9fddff, #93a9ff)",
        fontFamily: "'Segoe UI', sans-serif"
    },

    nav: {
        display: "flex",
        alignItems: "center",
        marginBottom: "2rem"
    },

    logo: {
        display: "flex",
        alignItems: "center"
    },

    logoIcon: {
        fontSize: 20
    },

    logoText: {
        marginLeft: 8,
        fontSize: 22,
        fontWeight: 700
    },

    hero: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        marginTop: 40
    },

    left: {
        width: 480
    },

    tag: {
        fontSize: 14,
        marginBottom: 10
    },

    title: {
        fontSize: 46,
        fontWeight: 700,
        lineHeight: 1.2,
        margin: "10px 0"
    },

    titleSpan: {
        color: "#000"
    },

    sub: {
        fontSize: 16,
        lineHeight: 1.6,
        marginTop: 10
    },

    btnGroup: {
        display: "flex",
        gap: 12,
        marginTop: 20
    },

    stats: {
        display: "flex",
        gap: 16,
        marginTop: 20
    },

    statCard: {
        background: "rgba(255,255,255,0.8)",
        padding: "10px 14px",
        borderRadius: 12,
        fontSize: 14,
        boxShadow: "0 8px 20px rgba(0,0,0,0.15)"
    },

    btnPrimary: {
        background: "#000544",
        color: "#cfdeff",
        border: "none",
        borderRadius: 8,
        padding: "10px 16px",
        cursor: "pointer",
        fontWeight: 500
    },

    btnOutline: {
        background: "rgba(7,0,56,0.15)",
        border: "1px solid rgba(5,0,81,0.5)",
        borderRadius: 8,
        padding: "10px 16px",
        cursor: "pointer"
    },

    right: {
        width: 420
    },

    image: {
        width: "100%",
        borderRadius: 20,
        boxShadow: "0 20px 50px rgba(0,0,0,0.2)"
    }
};