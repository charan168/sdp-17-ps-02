import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { FaJira } from 'react-icons/fa';
import { register } from '../../redux/authSlice';

const Signup = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { isLoading } = useSelector((state) => state.auth);

	const [state, setState] = useState({ email: '', password: '', username: '' });

	const handleChange = (e) =>
		setState((prev) => ({ ...prev, [e.target.name]: e.target.value }));

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			await dispatch(register(state));
			navigate('/signin');
		} catch {
			// error toast is shown inside the slice
		}
	};

	return (
		<div className='auth'>
			<div className='auth-card'>
				<div className='auth-card__logo'>
					<FaJira />
					<h1>Create your account</h1>
					<p>Start organizing your work in minutes</p>
				</div>
				<form onSubmit={handleSubmit}>
					<div className='field'>
						<label htmlFor='username'>Full name</label>
						<input
							id='username'
							type='text'
							name='username'
							value={state.username}
							placeholder='Jane Doe'
							onChange={handleChange}
							autoComplete='name'
						/>
					</div>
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
							placeholder='At least 6 characters'
							onChange={handleChange}
							autoComplete='new-password'
						/>
					</div>
					<button className='btn btn--primary btn--block' disabled={isLoading}>
						{isLoading ? 'Signing up…' : 'Sign up'}
					</button>
				</form>
				<div className='auth-card__footer'>
					Already have an account? <Link to='/signin'>Sign in</Link>
				</div>
			</div>
		</div>
	);
};

export default Signup;
