import { Component, ErrorInfo, ReactNode } from "react";
import kirimLogError from "../../../lib/kirimLogError";
import logout from "../../../lib/logout";

interface Props {
  children: ReactNode;
}
interface State {
  error: boolean;
}

const tombol = {
  padding: "12px 24px",
  borderRadius: 8,
  fontSize: 16,
  width: "100%",
  maxWidth: 300,
  marginTop: 12,
};

/**
 * Tanpa ini, satu error saat render membuat React mengosongkan seluruh halaman.
 * Sengaja tidak memakai Chakra, karena ThemeProvider sendiri bisa ikut gagal.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: false };

  static getDerivedStateFromError(): State {
    return { error: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    kirimLogError(error, info.componentStack || "");
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: 24,
          background: "#fff",
          color: "#222",
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
          Halaman gagal ditampilkan
        </h2>
        <p>
          Laporan error dikirim ke SIM RS. Silakan muat ulang aplikasi. Jika
          masih terjadi, masuk ulang ke akun Anda.
        </p>
        <button
          style={{ ...tombol, background: "#16b3ac", color: "#fff" }}
          onClick={() => window.location.assign("/beranda")}
        >
          Muat ulang
        </button>
        <button
          style={{ ...tombol, border: "1px solid #ccc" }}
          onClick={() => {
            logout();
            window.location.assign("/login");
          }}
        >
          Masuk ulang
        </button>
      </div>
    );
  }
}
