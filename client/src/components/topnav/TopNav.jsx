import { FiMenu } from 'react-icons/fi';

const TopNav = () => {
    return (
        <div className="topnav">
            <div className="topnav__left">
                <div className="topnav__brand">
                    <FiMenu className="icon" />
                    <span className="brand-text">Task Manager</span>
                </div>
                <nav className="topnav__nav">
                    <a href="#" className="topnav__link">Dashboard</a>
                    <a href="#" className="topnav__link">Projects</a>
                    <a href="#" className="topnav__link">Reports</a>
                </nav>
            </div>
            <div className="topnav__right"></div>
        </div>
    );
};

export default TopNav;