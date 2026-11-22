import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { FaJira } from 'react-icons/fa';
import { signin } from '../../redux/authSlice';

const Signin = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { isLoading } = useSelector((state) => state.auth);

	const [state, setState] = useState({ email: '', password: '' });

	const handleChange = (e) =>
		setState((prev) => ({ ...prev, [e.target.name]: e.target.value }));

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			await dispatch(signin(state));
			navigate('/dashboard');
		} catch {
			// error toast is shown inside the slice
		}
	};

	return (
		<div className='auth'>
			<div className='auth-card'>
				<div className='auth-card__logo'>
					<FaJira />
					<h1>Sign in</h1>
					<p>Welcome back to Task Manager</p>
				</div>
				<form onSubmit={handleSubmit}>
					<div className='field'>
						<label htmlFor='email'>Email</label>
						<input
							id='email'
							type='email'
							name='email'
							value={state.email}
							placeholder='you@example.com'
							onChange={handleChange}
							autoComplete='email'
						/>
					</div>
					<div className='field'>
						<label htmlFor='password'>Password</label>
						<input
							id='password'
							type='password'
							name='password'
							value={state.password}
							placeholder='••••••••'
							onChange={handleChange}
							autoComplete='current-password'
						/>
					</div>
					<button className='btn btn--primary btn--block' disabled={isLoading}>
						{isLoading ? 'Signing in…' : 'Sign in'}
					</button>
				</form>
				<div className='auth-card__footer'>
					New here? <Link to='/signup'>Create an account</Link>
				</div>
			</div>
		</div>
	);
};

export default Signin;
