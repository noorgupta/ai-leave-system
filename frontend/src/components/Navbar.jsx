function Navbar({ role }) {
  return (
    <div style={styles.navbar}>
      <h2>Leave Management System</h2>
      <div>
        <span>{role.toUpperCase()}</span>
        <button onClick={() => {
          localStorage.clear();
          window.location.href = "/";
        }}>
          Logout
        </button>
      </div>
    </div>
  );
}

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px 30px",
    background: "#4f46e5",
    color: "white"
  }
};

export default Navbar;
